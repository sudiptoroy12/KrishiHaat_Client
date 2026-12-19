import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { batchExists } from "@/lib/data/batches";

/**
 * Pre-stream request check (Next 16 "Proxy" — formerly middleware).
 *
 * With Cache Components the prerendered shell is sent first, which fixes
 * the HTTP status at 200 — so a request-time notFound() inside the page
 * can only render the 404 UI with a 200 status. Checking the batch id
 * here, before the response starts, lets unknown ids return a genuine
 * 404 while valid ids stream the detail page untouched.
 * (See next docs: loading.md → Status codes.)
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

  return NextResponse.next();
}

export const config = {
  matcher: "/batches/:path*",
};
