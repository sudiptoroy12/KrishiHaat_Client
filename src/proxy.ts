import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/** Mirror cookie written by the client after a successful JWT exchange. */
const AUTH_COOKIE = "kh-auth";

/** MongoDB ObjectId (24 hex chars) — the only ids /batches/:id accepts. */
const OBJECT_ID = /^[0-9a-f]{24}$/i;

/**
 * Pre-stream request check (Next 16 "Proxy" — formerly middleware).
 *
 * Two independent jobs:
 *
 * 1. Batch id guard — with Cache Components the prerendered shell is
 *    sent first, which fixes the HTTP status at 200 — so a request-time
 *    notFound() inside the page can only render the 404 UI with a 200
 *    status. Checking the id SHAPE here, before the response starts,
 *    lets malformed ids return a genuine 404 while real MongoDB
 *    ObjectIds stream the detail page untouched and the backend
 *    (GET /api/batches/:id) decides whether the batch exists. No mock
 *    data and no backend requests are involved.
 *
 * 2. Dashboard gate — an OPTIMISTIC check of the `kh-auth` mirror cookie
 *    (value "1", no secrets) so direct URL navigation to /dashboard/*
 *    without a session bounces to /login?redirect=… before anything
 *    streams. The cookie is client-written and therefore spoofable by
 *    design: this is only a first line. The AuthProvider re-validates
 *    the real session (session → JWT exchange → role) on the client,
 *    and every API request is authorized server-side by the backend —
 *    frontend protection never replaces backend authorization.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/batches/")) {
    const id = pathname.slice("/batches/".length).split("/")[0] ?? "";
    // Well-formed ObjectId (or a deeper path under one) → let the route
    // render; the API answers 404 for ids that don't exist.
    if (id && OBJECT_ID.test(id)) return NextResponse.next();

    // Malformed id → serve the not-found route with a real 404 status.
    return NextResponse.rewrite(new URL("/_not-found", request.nextUrl), {
      status: 404,
    });
  }

  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const hasSession = request.cookies.get(AUTH_COOKIE)?.value === "1";
    if (!hasSession) {
      const login = new URL("/login", request.url);
      const returnTo = `${pathname}${request.nextUrl.search}`;
      login.searchParams.set("redirect", returnTo);
      return NextResponse.redirect(login);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/batches/:path*", "/dashboard/:path*"],
};
