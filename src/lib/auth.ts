/**
 * Client-side auth session: storage, sign-in/sign-up, JWT exchange and
 * role-based routing.
 *
 * Flow (the backend is the single source of truth):
 *   1. Better Auth (existing backend instance) authenticates email +
 *      password and returns an opaque SESSION token in the response body.
 *   2. That session token is exchanged at POST /api/auth/token for our
 *      HS256 JWT + the canonical public user (role, isVerified, …).
 *   3. JWT + user + session token are persisted in localStorage so the
 *      session survives a refresh; the session token also lets the next
 *      boot silently re-exchange for a FRESH JWT and fresh role/verified
 *      flags (admin verification changes show up without re-login).
 *
 * A `kh-auth` mirror cookie (value "1", no secrets) is written alongside
 * so the Next proxy can gate /dashboard/* before the page streams — it is
 * deliberately spoofable: the API still enforces every authorization rule.
 *
 * No backend secret ever reaches the browser: only NEXT_PUBLIC_API_URL.
 */
import { ApiError, setTokenProvider } from "@/lib/api";
import {
  API_BASE_URL,
  authClient,
  AuthError,
  toAuthError,
} from "@/lib/auth-client";
import type { Role, User } from "@/types";

/* ------------------------------ storage ------------------------------ */

const STORAGE_KEY = "krishihaat.auth";
const MIRROR_COOKIE = "kh-auth";

interface StoredAuth {
  /** Our JWT — sent as Authorization: Bearer on every API call. */
  token: string;
  /** Better Auth session token — kept only to re-exchange on boot. */
  sessionToken: string;
  user: User;
}

function readStoredAuth(): StoredAuth | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredAuth>;
    if (!parsed.token || !parsed.sessionToken || !parsed.user) return null;
    return parsed as StoredAuth;
  } catch {
    return null;
  }
}

function writeStoredAuth(auth: StoredAuth): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
  // Mirror cookie for the proxy's optimistic gate (7 days, matches JWT TTL).
  document.cookie = `${MIRROR_COOKIE}=1; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`;
}

/** Remove every trace of the session: storage, mirror cookie, token source. */
function clearStoredAuth(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    document.cookie = `${MIRROR_COOKIE}=; path=/; max-age=0; samesite=lax`;
  }
}

/** Every API request through api.ts reads the JWT from here. */
setTokenProvider(() => readStoredAuth()?.token ?? null);

/* ------------------------------ exchange ----------------------------- */

interface ExchangeResponse {
  success: boolean;
  token: string;
  user: User;
}

/**
 * POST /api/auth/token — swap a Better Auth session token for our JWT.
 * Uses a raw fetch because api.ts attaches the (different) JWT.
 */
async function exchangeSession(sessionToken: string): Promise<ExchangeResponse> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${sessionToken}`,
      },
      cache: "no-store",
      // Bounds the app-boot restore: without it a hung exchange leaves
      // authStatus "loading" forever and every guarded page (incl. /ai)
      // would show its skeleton indefinitely. On timeout the catch below
      // becomes a network ApiError and restoreSession settles as
      // "unverified" - the stored session is kept, never logged out.
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError("Network error — could not reach the server", 0);
  }

  const payload = (await response.json().catch(() => null)) as
    | (ExchangeResponse & { message?: string })
    | null;

  if (!response.ok || !payload?.token || !payload?.user) {
    throw new ApiError(
      payload?.message ?? `Token exchange failed (status ${response.status})`,
      response.status
    );
  }
  return payload;
}

/* --------------------------- public API ------------------------------ */

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  /** Self-selected at sign-up; the backend forces user|operator only. */
  role: Extract<Role, "user" | "operator">;
  farmName?: string;
  /** Optional delivery/farm address captured at sign-up. */
  address?: string;
  /** ImgBB URL from POST /api/uploads/image — never raw image bytes. */
  image?: string;
}

/**
 * Sign in with email + password. On success the session is stored and the
 * fresh public user is returned; on failure an AuthError carries the
 * backend's real message (e.g. "Invalid email or password").
 */
export async function login(
  email: string,
  password: string
): Promise<User> {
  const { data, error } = await authClient.signIn.email({
    email: email.trim(),
    password,
  });
  if (error) throw toAuthError(error);
  if (!data?.token) throw new AuthError("Sign-in failed — no session returned.");

  const exchange = await exchangeSession(data.token);
  writeStoredAuth({
    token: exchange.token,
    sessionToken: data.token,
    user: exchange.user,
  });
  return exchange.user;
}

/* --------------------------- demo login ------------------------------ */

export type DemoRole = "admin" | "operator" | "buyer";

interface DemoLoginResponse {
  success: boolean;
  token: string;
  sessionToken: string;
  user: User;
}

/**
 * One-click demo sign-in.
 *
 * The browser sends ONLY the role key ("admin" | "operator" | "buyer") —
 * never an email or password. The backend reads the demo credentials from
 * its own environment variables, verifies them through Better Auth and
 * returns our JWT plus the Better Auth session token. Storing both via
 * writeStoredAuth means boot-time refresh (restoreSession) and sign-out
 * (logout) behave identically to normal email/password sign-in.
 */
export async function loginWithDemo(role: DemoRole): Promise<User> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/demo-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new AuthError("Could not reach the server. Please try again.");
  }

  const payload = (await response.json().catch(() => null)) as
    | (DemoLoginResponse & { message?: string })
    | null;

  if (
    !response.ok ||
    !payload?.token ||
    !payload?.sessionToken ||
    !payload?.user
  ) {
    throw new AuthError(
      payload?.message ?? `Demo sign-in failed (status ${response.status})`,
      response.status
    );
  }

  writeStoredAuth({
    token: payload.token,
    sessionToken: payload.sessionToken,
    user: payload.user,
  });
  return payload.user;
}

/**
 * Sign in with Google.
 *
 * The browser obtains a Google ID token (Google Identity Services), then
 * Better Auth VERIFIES it server-side (JWKS) and creates/links the account
 * — same users collection, same databaseHooks (role forced to user|operator
 * on sign-up; existing accounts keep their role and profile because
 * account linking only adds an `accounts` row). The response body carries
 * the session token (bearer plugin, credentials:"omit"), which goes through
 * the exact same POST /api/auth/token exchange as email/password.
 *
 * No OAuth secret ever reaches the browser: only the public client ID.
 */
export async function signInWithGoogle(idToken: string): Promise<User> {
  const { data, error } = await authClient.signIn.social({
    provider: "google",
    idToken: { token: idToken },
  });
  if (error) throw toAuthError(error);
  // The response is a union: {redirect, url} (redirect flow) or
  // {redirect:false, token, user} (idToken flow) — narrow with `in`.
  if (!data || !("token" in data) || !data.token) {
    throw new AuthError("Google sign-in failed — no session returned.");
  }

  const exchange = await exchangeSession(data.token);
  writeStoredAuth({
    token: exchange.token,
    sessionToken: data.token,
    user: exchange.user,
  });
  return exchange.user;
}

/**
 * Register a buyer (role "user") or farmer group (role "operator").
 * The payload never contains admin or isVerified — the backend's
 * databaseHooks would strip them anyway (R3), and we don't send them.
 */
export async function register(input: RegisterInput): Promise<User> {
  // Built as one object so every extra field (phone, district, role,
  // farmName) is sent; typed against the inferred Better Auth body.
  type SignUpBody = Parameters<typeof authClient.signUp.email>[0];
  const payload = {
    name: input.name.trim(),
    email: input.email.trim(),
    password: input.password,
    phone: input.phone.trim(),
    district: input.district,
    role: input.role,
    ...(input.role === "operator" && input.farmName
      ? { farmName: input.farmName.trim() }
      : {}),
    ...(input.address ? { address: input.address.trim() } : {}),
    ...(input.image ? { image: input.image } : {}),
  } as SignUpBody;

  const { data, error } = await authClient.signUp.email(payload);
  if (error) throw toAuthError(error);
  if (!data?.token) throw new AuthError("Registration failed — no session returned.");

  const exchange = await exchangeSession(data.token);
  writeStoredAuth({
    token: exchange.token,
    sessionToken: data.token,
    user: exchange.user,
  });
  return exchange.user;
}

/**
 * Log out: clear local session first (so no request can race with an
 * expired token), then best-effort revoke the server session. The
 * server-side revoke is nice-to-have — our JWT stays valid until it
 * expires, but the client can no longer present it.
 */
export async function logout(): Promise<void> {
  const stored = readStoredAuth();
  clearStoredAuth();

  try {
    await authClient.signOut({
      fetchOptions: {
        headers: stored?.sessionToken
          ? { Authorization: `Bearer ${stored.sessionToken}` }
          : {},
      },
    });
  } catch {
    /* Network or server hiccup — local logout already succeeded. */
  }
}

/* --------------------------- boot restore ---------------------------- */

export type RestoreResult =
  /** Verified against the backend — safe to render authenticated UI. */
  | { status: "authenticated"; user: User; token: string }
  /** No session, or the backend rejected it (401) — must log in. */
  | { status: "unauthenticated" }
  /** Backend unreachable; the stored session is shown but unverified. */
  | { status: "unverified"; user: User; token: string };

/**
 * Restore the session on app boot. Prefers a silent re-exchange (fresh
 * JWT + fresh role/isVerified); falls back to validating the stored JWT
 * via GET /profile when the session token is missing. Only a 401 clears
 * the session — a flaky network never logs the user out.
 */
export async function restoreSession(): Promise<RestoreResult> {
  const stored = readStoredAuth();
  if (!stored) return { status: "unauthenticated" };

  try {
    if (stored.sessionToken) {
      const fresh = await exchangeSession(stored.sessionToken);
      const next: StoredAuth = {
        token: fresh.token,
        sessionToken: stored.sessionToken,
        user: fresh.user,
      };
      writeStoredAuth(next);
      return { status: "authenticated", user: fresh.user, token: fresh.token };
    }

    const { user } = await apiProfile();
    writeStoredAuth({ ...stored, user });
    return { status: "authenticated", user, token: stored.token };
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      clearStoredAuth();
      return { status: "unauthenticated" };
    }
    // Network error / rate limit / 5xx — keep what we have, unverified.
    return { status: "unverified", user: stored.user, token: stored.token };
  }
}

/** GET /api/profile with the stored JWT (used when no session token exists). */
async function apiProfile(): Promise<{ user: User }> {
  const stored = readStoredAuth();
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/profile`, {
      headers: stored?.token
        ? { Authorization: `Bearer ${stored.token}` }
        : {},
      cache: "no-store",
      // Same boot-time bound as exchangeSession: the restore path must
      // always settle so authStatus leaves "loading" (see restoreSession).
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new ApiError("Network error — could not reach the server", 0);
  }
  const payload = (await response.json().catch(() => null)) as
    | { user?: User; message?: string }
    | null;
  if (!response.ok || !payload?.user) {
    throw new ApiError(
      payload?.message ?? `Profile check failed (status ${response.status})`,
      response.status
    );
  }
  return { user: payload.user };
}

/** Replace the stored user (after a profile refresh, etc.). */
export function updateStoredUser(user: User): void {
  const stored = readStoredAuth();
  if (stored) writeStoredAuth({ ...stored, user });
}

/* ------------------------- role-based routing ------------------------ */

/** Home dashboard for a role — the backend's role, never a client guess. */
export function dashboardPathFor(user: User): string {
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "operator") {
    return user.isVerified ? "/dashboard/operator" : "/dashboard/pending";
  }
  return "/dashboard/user";
}

/**
 * Whether `user` may view `pathname` under /dashboard (client-side gate;
 * the API enforces the same rules server-side on every request).
 */
export function canAccessDashboardPath(user: User, pathname: string): boolean {
  if (pathname === "/dashboard" || pathname === "/dashboard/profile") return true;
  if (pathname.startsWith("/dashboard/admin")) return user.role === "admin";
  if (pathname.startsWith("/dashboard/operator")) {
    return user.role === "operator" && user.isVerified;
  }
  if (pathname.startsWith("/dashboard/pending")) {
    return user.role === "operator" && !user.isVerified;
  }
  if (pathname.startsWith("/dashboard/user")) return user.role === "user";
  return true;
}
