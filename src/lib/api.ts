/**
 * KrishiHaat API service.
 *
 * Thin fetch wrapper around the Express API with:
 *  - base URL from NEXT_PUBLIC_API_URL (server address only, never secrets),
 *  - JSON request/response handling,
 *  - a pluggable auth-token provider so protected requests can send
 *    `Authorization: Bearer <jwt>` (registered later, during the auth phase),
 *  - a normalized `ApiError` carrying the server's message + HTTP status.
 */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

type TokenProvider = () => string | null | undefined;

let tokenProvider: TokenProvider | null = null;

/** Register how the current JWT is read (set once during auth bootstrap). */
export function setTokenProvider(provider: TokenProvider): void {
  tokenProvider = provider;
}

interface RequestOptions extends Omit<RequestInit, "body" | "headers"> {
  body?: unknown;
  headers?: Record<string, string>;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, cache, ...rest } = options;

  const requestHeaders = new Headers(headers);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const token = tokenProvider?.();
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: requestHeaders,
      body:
        body === undefined ? undefined : isFormData ? (body as FormData) : JSON.stringify(body),
      cache: cache ?? "no-store",
    });
  } catch (err) {
    // AbortSignal.timeout() / cancellation reject with a named DOMException
    // (TimeoutError / AbortError). Surface them as their own honest message
    // instead of the generic network-failure text, so callers (e.g. the
    // /ai chat) can tell "server too slow" apart from "server unreachable".
    const name = (err as { name?: string } | null)?.name;
    if (name === "TimeoutError" || name === "AbortError") {
      throw new ApiError(
        "Request timed out — the server took too long to respond. Please try again.",
        0
      );
    }
    throw new ApiError("Network error — could not reach the server", 0);
  }

  // No content (204) — nothing to parse.
  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload as { message?: string } | null)?.message ??
      `Request failed (status ${response.status})`;
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "DELETE" }),
};
