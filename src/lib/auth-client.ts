/**
 * Better Auth browser client — a thin HTTP client for the EXISTING
 * backend Better Auth instance (server/src/config/betterauth.js).
 *
 * Rules honoured here:
 *  - no second Better Auth server and no duplicated auth logic in Next.js;
 *    every sign-up / sign-in / sign-out request is served by the Express
 *    API, which owns the database hooks (role forced to user|operator,
 *    isVerified always false on sign-up) and the password policy;
 *  - `baseURL` is the API *origin* only (no path): better-auth appends
 *    `/api/auth` itself, matching how the handler is mounted in Express;
 *  - the API's CORS config is `credentials:false` with
 *    `allowedHeaders:[Content-Type, Authorization]`, so the library
 *    default `credentials:"include"` is overridden to `"omit"` — cookies
 *    never cross the origin boundary. The session token travels back in
 *    the response body and is exchanged for our JWT (see ./auth.ts).
 *
 * Only NEXT_PUBLIC_* values reach the browser — no backend secrets.
 */
import { createAuthClient } from "better-auth/client";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

/** Public API base (NEXT_PUBLIC_* only — never a backend secret). */
export { API_BASE_URL };

/** API origin, e.g. http://localhost:5000 (no /api, no trailing slash). */
export const AUTH_ORIGIN = new URL(API_BASE_URL).origin;

export const authClient = createAuthClient({
  baseURL: AUTH_ORIGIN,
  fetchOptions: {
    // See header: cross-origin requests must not send/receive cookies.
    credentials: "omit",
  },
});

/** Normalized failure from an auth call (server message when available). */
export class AuthError extends Error {
  readonly status: number;
  readonly code?: string;

  constructor(message: string, status = 0, code?: string) {
    super(message);
    this.name = "AuthError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Normalize a better-fetch failure into an honest AuthError:
 *  - HTTP failures resolve to `{ data: null, error: {...} }` where `error`
 *    merges the server body ({ message, code }) with `status`/`statusText`;
 *  - network failures (server down, offline) reject with an Error.
 * The server's real message is always preferred — never a fake success.
 */
export function toAuthError(error: unknown): AuthError {
  if (error instanceof AuthError) return error;
  // Thrown fetch failure (offline, server down, CORS blocked…).
  if (error instanceof Error) {
    return new AuthError("Could not reach the server. Please try again.");
  }
  const body = error as
    | { message?: string; code?: string; status?: number; statusText?: string }
    | null
    | undefined;
  const message =
    body?.message ||
    (body?.code ? body.code.replace(/_/g, " ").toLowerCase() : undefined) ||
    body?.statusText ||
    "Something went wrong. Please try again.";
  return new AuthError(message, body?.status ?? 0, body?.code);
}
