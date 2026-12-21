import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { batchExists } from "@/lib/data/batches";

/** Mirror cookie written by the client after a successful JWT exchange. */
const AUTH_COOKIE = "kh-auth";

/**
 * Pre-stream request check (Next 16 "Proxy" — formerly middleware).
 *
 * Two independent jobs:
 *
 * 1. Batch id guard — with Cache Components the prerendered shell is
 *    sent first, which fixes the HTTP status at 200 — so a request-time
 *    notFound() inside the page can only render the 404 UI with a 200
 *    status. Checking the batch id here, before the response starts,
 *    lets unknown ids return a genuine 404 while valid ids stream the
 *    detail page untouched. (See next docs: loading.md → Status codes.)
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
    // Known id (or a deeper path under a known id) → let the route render.
    if (id && batchExists(id)) return NextResponse.next();

    // Unknown id → serve the not-found route with a real 404 status.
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
