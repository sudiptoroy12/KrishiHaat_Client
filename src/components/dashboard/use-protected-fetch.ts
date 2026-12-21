"use client";

/**
 * Data hook for authenticated dashboard pages:
 *  - runs the fetcher with the JWT attached (via api.ts's token provider),
 *  - idles until the shell's role gate has opened (a hidden, not-allowed
 *    subtree must never fire a request the backend will reject),
 *  - exposes loading / error / retry states,
 *  - on a 401 ends the session honestly (clear + redirect to login)
 *    instead of rendering data it cannot trust; a 403 is a ROLE problem
 *    (the backend's contract: 401 = dead token, 403 = wrong role), so it
 *    renders as an error without touching the valid session.
 *
 * The fetcher is re-run when `deps` change (kept explicit so the effect
 * never loops on a fresh closure identity).
 */
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { useDashboardReady } from "@/components/dashboard/ready-context";

interface ProtectedFetchState<T> {
  data: T | null;
  error: unknown;
  loading: boolean;
  /** Re-run the fetcher (error "Try again" buttons). */
  reload: () => void;
}

export function useProtectedFetch<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList
): ProtectedFetchState<T> {
  const router = useRouter();
  const { status, logout } = useAuth();
  const ready = useDashboardReady();
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    // Wait for the boot restore AND the shell's role gate: while the
    // shell keeps children hidden, no request may fire; on "anonymous"
    // the shell redirects to /login, so there is nothing to fetch either.
    if (status !== "authenticated" || !ready) return;

    let cancelled = false;

    (async () => {
      // Reset for the new attempt (inside the async task, not the effect
      // body — react-hooks/set-state-in-effect).
      setLoading(true);
      setError(null);
      try {
        const result = await fetcher();
        if (cancelled) return;
        setData(result);
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        // 401 = the token is dead: end the session instead of pretending.
        // (403 means wrong role — the session itself is fine, so it falls
        // through to the error state below.)
        if (err instanceof ApiError && err.status === 401) {
          toast.error("Your session expired. Please sign in again.");
          await logout();
          router.replace("/login");
          return;
        }
        setError(err);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fetcher is intentionally omitted; `deps` lists its inputs.
  }, [status, ready, nonce, ...deps]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { data, error, loading, reload };
}
