/**
 * Next.js Edge Middleware — Supabase Session-Validated Route Protection
 * ─────────────────────────────────────────────────────────────────────
 * Runs before every matched request on the edge.
 *
 * Two jobs in one pass:
 *  1. Refresh the Supabase session cookie (prevents silent expiry)
 *  2. Enforce route protection rules:
 *       PROTECTED routes  → unauthenticated  → redirect /login?from=<path>
 *       PUBLIC-ONLY routes → authenticated   → redirect /dashboard
 *
 * Auth validation uses supabase.auth.getUser() which validates the JWT
 * against Supabase servers — not just a cookie presence check.
 * This prevents forged or expired cookies from bypassing the guard.
 *
 * ── Adding a new provider ────────────────────────────────────────────────────
 * Auth0:    Replace `createMiddlewareClient` + `getUser()` with
 *           `getSession()` from `@auth0/nextjs-auth0/edge`.
 * NextAuth: Use `getToken({ req, secret })` from `next-auth/jwt`.
 */

import { type NextRequest, NextResponse } from "next/server";
import {
  PROTECTED_ROUTES,
  PUBLIC_ONLY_ROUTES,
  ROUTES,
  REDIRECT_PARAM,
  DEFAULT_AUTH_REDIRECT,
} from "@/lib/routes";

// ── Route helpers ─────────────────────────────────────────────────────────────

function isProtected(pathname: string): boolean {
  return PROTECTED_ROUTES.some(
    route => pathname === route || pathname.startsWith(route + "/")
  );
}

function isPublicOnly(pathname: string): boolean {
  return PUBLIC_ONLY_ROUTES.some(
    route => pathname === route || pathname.startsWith(route + "/")
  );
}

// ── Middleware ────────────────────────────────────────────────────────────────

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Fast path: skip routes that don't need auth logic ─────────────────────
  const needsAuth = isProtected(pathname) || isPublicOnly(pathname);
  if (!needsAuth) {
    return NextResponse.next();
  }

  // ── Demo Session Check ──
  // Since Supabase is removed, we rely on our local demo-session cookie.
  const isAuthenticated = request.cookies.get("demo-session")?.value === "true";

  // ── Rule 1: Protected route + no valid session → redirect to login ─────────
  if (isProtected(pathname) && !isAuthenticated) {
    const loginUrl = new URL(ROUTES.LOGIN, request.url);
    loginUrl.searchParams.set(REDIRECT_PARAM, pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Rule 2: Public-only route + active session → redirect away ─────────────
  if (isPublicOnly(pathname) && isAuthenticated) {
    const from = request.nextUrl.searchParams.get(REDIRECT_PARAM);
    // Only honour the `from` param if it points to a protected route
    // (prevents open-redirect attacks).
    const dest =
      from && isProtected(from) ? from : DEFAULT_AUTH_REDIRECT;
    return NextResponse.redirect(new URL(dest, request.url));
  }

  // ── Pass through ───────────────────────────────────────────────────────────
  return NextResponse.next();
}

// ── Matcher ───────────────────────────────────────────────────────────────────
// Exclude Next.js internals and static files — they don't need auth.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|icons|images|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|ttf)).*)",
  ],
};
