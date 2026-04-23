/**
 * Core Shared Types
 * ─────────────────
 * System-wide interfaces used across all modules.
 */

/**
 * The unified result of processing + feature extraction for a single
 * user input. This is what flows into the Counseling Engine (Module 4).
 */
export interface UnifiedInputContext {
  /** Unique identifier for this input event */
  inputId: string;
  /** User session ID */
  sessionId: string;
  /** User ID */
  userId: string;
  /** ISO-8601 timestamp */
  timestamp: string;
  /** Which modalities contributed to this context */
  modalities: ("text" | "voice" | "image")[];
  /** The sanitized text content (from text or voice transcript) */
  textContent: string;
  /** Detected language */
  language: string;
  /** Whether a crisis was flagged by any module */
  crisisDetected: boolean;
  /** Combined confidence score (0-1) */
  overallConfidence: number;
}

/**
 * Module health status for monitoring (Module 8 integration).
 */
export interface ModuleHealthStatus {
  moduleName: string;
  status: "healthy" | "degraded" | "offline";
  lastChecked: string;
  errorRate: number;
  avgLatencyMs: number;
}

/**
 * Audit log entry for compliance (Module 6 integration).
 */
export interface AuditLogEntry {
  id: string;
  timestamp: string;
  action: string;
  userId: string;
  moduleName: string;
  details: Record<string, unknown>;
  /** PII-free description for external logs */
  sanitizedDescription: string;
}
