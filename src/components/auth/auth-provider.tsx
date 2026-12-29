"use client";

/**
 * Global auth context: session state (loading → authenticated|anonymous),
 * sign-in / sign-up / sign-out actions and boot-time restore.
 *
 * The backend stays the authority: state is only ever set from a real
 * Better Auth response that was exchanged for our JWT, and boot restore
 * re-validates against POST /auth/token (or GET /profile). A 401 clears
 * the session; a flaky network never fabricates one.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  logout as logoutRequest,
  login as loginRequest,
  loginWithDemo as demoLoginRequest,
  register as registerRequest,
  restoreSession,
  signInWithGoogle as googleSignInRequest,
  updateStoredUser,
  type DemoRole,
  type RegisterInput,
} from "@/lib/auth";
import type { User } from "@/types";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthContextValue {
  /** "loading" while the boot restore runs — guards wait, never flash. */
  status: AuthStatus;
  user: User | null;
  /** Email/password sign-in. Throws AuthError with the server's message. */
  login: (email: string, password: string) => Promise<User>;
  /** Google sign-in from a GIS ID token. Throws AuthError. */
  loginWithGoogle: (idToken: string) => Promise<User>;
  /** One-click demo sign-in (credentials stay on the backend). Throws AuthError. */
  loginWithDemo: (role: DemoRole) => Promise<User>;
  /** Buyer/operator registration + auto sign-in. Throws AuthError. */
  register: (input: RegisterInput) => Promise<User>;
  /** Clears local + server session and resets state to anonymous. */
  logout: () => Promise<void>;
  /**
   * Merge freshly saved profile data into the session — writes localStorage
   * via updateStoredUser() AND refreshes the context state, so every
   * consumer (navbar avatar, dashboard shell) re-renders immediately.
   * Call only after a successful API response; never on failure.
   */
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;

    (async () => {
      const result = await restoreSession();
      if (cancelled) return;
      if (result.status === "unauthenticated") {
        setUser(null);
        setStatus("anonymous");
      } else {
        setUser(result.user);
        setStatus("authenticated");
      }
    })();

    return () => {
      cancelled = true;
      mounted.current = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const next = await loginRequest(email, password);
    if (mounted.current) {
      setUser(next);
      setStatus("authenticated");
    }
    return next;
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const next = await googleSignInRequest(idToken);
    if (mounted.current) {
      setUser(next);
      setStatus("authenticated");
    }
    return next;
  }, []);

  const loginWithDemo = useCallback(async (role: DemoRole) => {
    const next = await demoLoginRequest(role);
    if (mounted.current) {
      setUser(next);
      setStatus("authenticated");
    }
    return next;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const next = await registerRequest(input);
    if (mounted.current) {
      setUser(next);
      setStatus("authenticated");
    }
    return next;
  }, []);

  const logout = useCallback(async () => {
    await logoutRequest();
    if (mounted.current) {
      setUser(null);
      setStatus("anonymous");
    }
  }, []);

  const updateUser = useCallback((next: User) => {
    // Storage first (existing mechanism), then the in-memory session that
    // the navbar/shell read — both must agree or a reload would "fix" it.
    updateStoredUser(next);
    if (mounted.current) setUser(next);
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      login,
      loginWithGoogle,
      loginWithDemo,
      register,
      logout,
      updateUser,
    }),
    [
      status,
      user,
      login,
      loginWithGoogle,
      loginWithDemo,
      register,
      logout,
      updateUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** Read the auth context (throws outside AuthProvider). */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
