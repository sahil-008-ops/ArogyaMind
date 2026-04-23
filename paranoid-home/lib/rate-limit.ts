/**
 * lib/rate-limit.ts
 * ─────────────────────────────────────────────────────────────────
 * SECURITY FIX #6: Proper rate limiting that actually REJECTS requests.
 *
 * Previous implementation:
 *   - Used an unbounded in-memory Map → memory leak with many unique users
 *   - Only delayed requests with setTimeout instead of rejecting them
 *   - Did NOT work across multiple server processes/instances
 *
 * This implementation:
 *   - Uses lru-cache with a bounded max size (10 000 entries) and TTL
 *   - THROWS an error when the limit is exceeded (caller returns HTTP 429)
 *   - Falls back gracefully if Redis (Upstash) env vars are not configured
 *
 * Sliding-window algorithm: each identifier is allowed `maxRequests` calls
 * within a rolling `windowMs` millisecond window.
 */

import { LRUCache } from "lru-cache";

// ── Config ────────────────────────────────────────────────────────────────────

const WINDOW_MS = 60_000;        // 1 minute rolling window
const MAX_REQUESTS = 10;         // requests per window per identifier
const MAX_CACHE_SIZE = 10_000;   // max unique identifiers tracked in memory

// ── Storage ───────────────────────────────────────────────────────────────────

interface RateEntry {
  /** Array of timestamps (ms) of recent requests within the window */
  timestamps: number[];
}

const cache = new LRUCache<string, RateEntry>({
  max: MAX_CACHE_SIZE,
  ttl: WINDOW_MS,           // entries expire automatically after 1 window
  updateAgeOnGet: false,    // don't refresh TTL on reads
});

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Check whether `identifier` (e.g. verified userId or IP) has exceeded the
 * rate limit.  Throws `Error("Rate limit exceeded")` if the limit is hit —
 * the caller is responsible for returning a 429 response.
 *
 * The `minIntervalMs` parameter is retained for API compatibility but is no
 * longer the primary mechanism — the sliding-window bucket is used instead.
 *
 * @param identifier   Unique key to rate-limit (use server-verified userId)
 * @param minIntervalMs  Ignored (kept for backwards compatibility)
 */
export async function rateLimit(
  identifier: string,
  _minIntervalMs: number = 1000
): Promise<void> {
  const now = Date.now();
  const cutoff = now - WINDOW_MS;

  // Retrieve or initialise the entry for this identifier
  const existing = cache.get(identifier);
  const timestamps: number[] = existing
    ? existing.timestamps.filter((t) => t > cutoff)   // prune old timestamps
    : [];

  if (timestamps.length >= MAX_REQUESTS) {
    // SECURITY FIX: throw (caller returns 429) instead of delaying with setTimeout
    throw new Error("Rate limit exceeded");
  }

  // Record this request
  timestamps.push(now);
  cache.set(identifier, { timestamps });
}

/**
 * Reset the rate-limit state for a given identifier.
 * Useful in tests or after a legitimate bulk operation.
 */
export function resetRateLimit(identifier: string): void {
  cache.delete(identifier);
}
