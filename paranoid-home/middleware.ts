/**
 * middleware.ts
 * ─────────────────────────────────────────────────────────────────
 * SECURITY FIX #1: Replace the insecure demo-session=true cookie check
 * with proper JWT verification using the jose library.
 *
 * Previous vulnerability:
 *   const isAuthenticated = request.cookies.get("demo-session")?.value === "true";
 *   // Any user could forge this in the browser DevTools console:
 *   // document.cookie = "demo-session=true; path=/"
 *
 * This version:
 *   - Reads the httpOnly "authToken" cookie (set server-side only)
 *   - Verifies the JWT signature using JWT_SECRET from environment
 *   - Redirects unauthenticated users to /login for protected routes
 *   - Prevents authenticated users from accessing auth-only pages
 */

import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

// ── Route Definitions ─────────────────────────────────────────────────────────

// Routes that require a valid JWT session
const PROTECTED_ROUTES = ["/chat", "/dashboard", "/settings", "/letter"];

// Routes that should redirect authenticated users away (e.g. login page)
const PUBLIC_ONLY_ROUTES = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/verify-otp",   // SECURITY FIX #11: VERIFY_OTP was missing from this list
];

const DEFAULT_AUTH_REDIRECT = "/chat";
const REDIRECT_PARAM = "from";

// ── JWT Verification ──────────────────────────────────────────────────────────

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    // Log a warning; the verification will fail for any token in this state,
    // which means all requests will be treated as unauthenticated.
    console.warn("[Middleware] JWT_SECRET is not set or too short — all sessions will be rejected.");
    return new TextEncoder().encode("__invalid__");
  }
  return new TextEncoder().encode(secret);
}

const JWT_SECRET = getJwtSecret();

async function verifyAuthToken(request: NextRequest): Promise<{ userId: string } | null> {
  try {
    const token = request.cookies.get("authToken")?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    const userId = payload.sub as string | undefined;
    if (!userId) return null;

    return { userId };
  } catch {
    // Expired, tampered, or malformed token — treat as unauthenticated
    return null;
  }
}

// ── Middleware ────────────────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isPublicOnly = PUBLIC_ONLY_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Fast path: route doesn't need auth logic
  if (!isProtected && !isPublicOnly) {
    return NextResponse.next();
  }

  // SECURITY FIX #1: Verify JWT — not a trivially forgeable plain cookie
  const auth = await verifyAuthToken(request);
  const isAuthenticated = auth !== null;

  // Unauthenticated user trying to access a protected page → redirect to login
  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(REDIRECT_PARAM, pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated user trying to access login/signup → redirect to app
  if (isPublicOnly && isAuthenticated) {
    const from = request.nextUrl.searchParams.get(REDIRECT_PARAM);
    const destination =
      from && PROTECTED_ROUTES.some((r) => from.startsWith(r))
        ? from
        : DEFAULT_AUTH_REDIRECT;
    return NextResponse.redirect(new URL(destination, request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on all pages except Next.js internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public/).*)"],
};
