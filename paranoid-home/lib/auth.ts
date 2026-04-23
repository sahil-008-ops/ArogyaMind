/**
 * lib/auth.ts
 * ─────────────────────────────────────────────────────────────────
 * JWT-based authentication helpers.
 *
 * SECURITY FIX #1, #2, #3:
 *   - Replaces the demo-session=true cookie with proper JWT verification
 *   - All API endpoints must call requireAuth() to validate the caller
 *   - Server issues and verifies JWTs — no client-side identity spoofing
 *
 * Generate JWT_SECRET:
 *   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
 */

import { NextRequest, NextResponse } from "next/server";
import { jwtVerify, SignJWT } from "jose";

// ── Secret (lazy) ─────────────────────────────────────────────────────────────
// We initialise lazily (on first use) instead of at module load time so that
// `next build` doesn't crash when JWT_SECRET is absent in the build environment.
// In production, the error will be thrown on the first request.

let _jwtSecret: Uint8Array | null = null;

function getJwtSecret(): Uint8Array {
  if (_jwtSecret) return _jwtSecret;

  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "JWT_SECRET must be set to a 64+ character random string in production. " +
        "Generate with: node -e \"console.log(require('crypto').randomBytes(64).toString('hex'))\""
      );
    }
    // Development: warn but allow with an insecure fallback
    console.warn(
      "[AUTH] ⚠️  JWT_SECRET not set — using insecure development default. " +
      "Set JWT_SECRET in .env.local before deploying!"
    );
  }

  _jwtSecret = new TextEncoder().encode(
    secret ?? "dev-only-insecure-secret-change-me-now"
  );
  return _jwtSecret;
}

const JWT_EXPIRY = process.env.JWT_EXPIRY ?? "24h";

// ── Token Creation ────────────────────────────────────────────────────────────

/**
 * Sign a new JWT for a given userId.
 * Call this on successful login/signup and set the cookie on the response.
 */
export async function createAuthToken(userId: string): Promise<string> {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(JWT_EXPIRY)
    .sign(getJwtSecret());
}

/**
 * Set the authToken cookie on a NextResponse (HttpOnly, Secure, SameSite=Strict).
 */
export function setAuthCookie(response: NextResponse, token: string): NextResponse {
  response.cookies.set("authToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24, // 24 hours
  });
  return response;
}

// ── Token Verification ────────────────────────────────────────────────────────

/**
 * Verify the JWT from the incoming request cookie.
 * Returns the userId (sub claim) or null if missing / invalid.
 */
export async function getAuthUser(request: NextRequest): Promise<string | null> {
  try {
    const token = request.cookies.get("authToken")?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret());
    const userId = payload.sub as string | undefined;
    if (!userId) return null;

    return userId;
  } catch {
    // Token missing, expired, or tampered — treat as unauthenticated
    return null;
  }
}

/**
 * Like getAuthUser(), but THROWS if the request is not authenticated.
 * Catch with: if (error.message === "Unauthorized") return 401 response.
 */
export async function requireAuth(request: NextRequest): Promise<string> {
  const userId = await getAuthUser(request);
  if (!userId) {
    throw new Error("Unauthorized");
  }
  return userId;
}

// ── Convenience: Build 401 Response ──────────────────────────────────────────

export function unauthorizedResponse(message = "Authentication required"): NextResponse {
  return NextResponse.json({ error: message }, { status: 401 });
}
