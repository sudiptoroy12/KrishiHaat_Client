"use client";

/**
 * "Continue with Google" button — Google Identity Services (GIS) ID-token
 * flow.
 *
 * Why an ID token instead of the classic OAuth redirect: the API sits on a
 * different origin with credentials:"omit" / CORS credentials:false, so a
 * redirect round-trip can never hand the cross-origin session back to this
 * tab. Instead the browser receives a Google ID token here, the backend
 * verifies it (Better Auth → Google JWKS) and returns its session token in
 * the response body, which then goes through the same POST /api/auth/token
 * exchange as email/password (see lib/auth.ts → signInWithGoogle).
 *
 * Only NEXT_PUBLIC_GOOGLE_CLIENT_ID reaches the browser — public by
 * design; the client secret stays on the server. When it is missing the
 * button stays visible but says honestly that Google sign-in is not
 * configured, instead of failing silently.
 */
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { AuthError } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

// `hl=en` pins the button language to English (GIS docs: add the hl
// parameter to the library src; renderButton's `locale` alone is only a
// hint). Without it the button follows the user's Google account or
// browser locale — which may not match this site's language.
const GIS_SRC = "https://accounts.google.com/gsi/client?hl=en";
const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

/** Minimal typing for the slice of the GIS API we actually use. */
interface GisResponse {
  credential?: string;
  error?: string;
}

interface GisApi {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GisResponse) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: Record<string, string | number>
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GisApi;
  }
}

/** One shared script load for the whole app (login ↔ register navigations). */
let gisLoading: Promise<void> | null = null;

function loadGoogleIdentityServices(): Promise<void> {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!gisLoading) {
    gisLoading = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = GIS_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        gisLoading = null; // allow the next mount to retry
        script.remove();
        reject(new Error("Google sign-in script failed to load"));
      };
      document.head.appendChild(script);
    });
  }
  return gisLoading;
}

type GisState = "unconfigured" | "loading" | "ready" | "failed";

interface GoogleButtonProps {
  /** Runs after the backend accepted the token and the session is set. */
  onSuccess?: (user: User) => void;
  className?: string;
}

export function GoogleButton({ onSuccess, className }: GoogleButtonProps) {
  const { loginWithGoogle } = useAuth();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const renderedRef = useRef(false);
  const [state, setState] = useState<GisState>(() =>
    CLIENT_ID ? "loading" : "unconfigured"
  );

  // The GIS callback closes over this effect's first render, so it reads
  // the latest props/methods through a ref instead of re-rendering the
  // button (a re-run would render a second Google button).
  const latestRef = useRef({ loginWithGoogle, onSuccess });
  useEffect(() => {
    latestRef.current = { loginWithGoogle, onSuccess };
  }, [loginWithGoogle, onSuccess]);

  useEffect(() => {
    if (!CLIENT_ID) return;
    let cancelled = false;

    (async () => {
      try {
        await loadGoogleIdentityServices();
        const google = window.google;
        const parent = containerRef.current;
        const wrapper = wrapperRef.current;
        // StrictMode double-invokes effects; render exactly one button.
        if (cancelled || renderedRef.current || !google?.accounts?.id || !parent || !wrapper) {
          return;
        }
        renderedRef.current = true;

        google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (response) => {
            const credential = response?.credential;
            if (!credential) return; // user closed the chooser — stay quiet
            (async () => {
              try {
                const user = await latestRef.current.loginWithGoogle(credential);
                latestRef.current.onSuccess?.(user);
              } catch (err) {
                toast.error(
                  err instanceof AuthError
                    ? err.message
                    : "Google sign-in failed. Please try again."
                );
              }
            })();
          },
        });

        // GIS caps the button at 400px; keep it inside our 48px slot.
        const width = Math.min(
          Math.max(wrapper.clientWidth || 300, 240),
          400
        );
        google.accounts.id.renderButton(parent, {
          type: "standard",
          theme: "outline",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          locale: "en",
          width,
        });
        if (!cancelled) setState("ready");
      } catch {
        if (!cancelled) setState("failed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleFallbackClick() {
    if (state === "loading") {
      toast.info("Google sign-in is still loading — try again in a moment.");
    } else if (state === "failed") {
      toast.error("Google sign-in failed to load.", {
        description: "Check your connection and reload the page.",
      });
    } else {
      toast.info("Google sign-in is not available yet.", {
        description:
          "Google login isn't configured on this deployment — email sign-in works today.",
      });
    }
  }

  const showFallback = state !== "ready";

  return (
    <div
      ref={wrapperRef}
      className={cn("relative h-12 w-full", className)}
      data-gis-state={state}
    >
      {showFallback && (
        <button
          type="button"
          onClick={handleFallbackClick}
          className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-heading transition-colors hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:ring-offset-background"
        >
          <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
            <path
              fill="#4285F4"
              d="M23.52 12.27c0-.84-.08-1.65-.22-2.43H12v4.6h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.6-5.15 3.6-8.79Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-3c-1.07.72-2.44 1.14-4.08 1.14-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.27A7.21 7.21 0 0 1 4.9 12c0-.79.14-1.56.37-2.27v-3.1H1.29A12 12 0 0 0 0 12c0 1.93.46 3.75 1.29 5.37l3.98-3.1Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.1C6.22 6.87 8.87 4.75 12 4.75Z"
            />
          </svg>
          Continue with Google
        </button>
      )}
      {/* GIS paints its own button (an iframe) into this slot when ready. */}
      <div
        ref={containerRef}
        className={
          state === "ready"
            ? "absolute inset-0 flex items-center justify-center"
            : "hidden"
        }
      />
    </div>
  );
}
