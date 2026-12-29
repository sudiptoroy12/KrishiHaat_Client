"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Loader2, ShieldCheck, ShoppingBasket, Sprout } from "lucide-react";
import { FormField, inputClasses } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { PasswordFeedback } from "@/components/auth/password-feedback";
import { passwordIsValid } from "@/lib/password";
import { useAuth } from "@/components/auth/auth-provider";
import { GoogleButton } from "@/components/auth/google-button";
import { dashboardPathFor, type DemoRole } from "@/lib/auth";
import { AuthError } from "@/lib/auth-client";
import type { User } from "@/types";

interface LoginFormProps {
  /** Path to return to after a real sign-in (from ?redirect=). */
  redirect?: string;
}

type Errors = Partial<Record<"email" | "password", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(email: string, password: string): Errors {
  const errors: Errors = {};
  if (!email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(email.trim()))
    errors.email = "That doesn’t look like a valid email address.";
  if (!password) errors.password = "Enter your password.";
  else if (!passwordIsValid(password))
    errors.password =
      "Password must be at least 6 characters with one uppercase and one lowercase letter.";
  return errors;
}

/**
 * One-click demo buttons: labels + icon only — NO emails or passwords here.
 * The backend resolves the email and password from its own env variables.
 */
const DEMO_ACCOUNTS: ReadonlyArray<{
  role: DemoRole;
  title: string;
  label: string;
  icon: typeof ShieldCheck;
}> = [
  {
    role: "admin",
    title: "Demo Admin",
    label: "Admin",
    icon: ShieldCheck,
  },
  {
    role: "operator",
    title: "Demo Operator",
    label: "Operator",
    icon: Sprout,
  },
  {
    role: "buyer",
    title: "Demo Buyer",
    label: "Buyer",
    icon: ShoppingBasket,
  },
];

/**
 * Sign-in form: inline validation, real email/password authentication
 * against the existing backend (Better Auth → JWT exchange), loading
 * state on submit and role-based redirect afterwards. The Google button
 * uses the GIS ID-token flow (see google-button.tsx) and is honest when
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured. The demo buttons call
 * POST /auth/demo-login on the backend (env-only credentials).
 */
export function LoginForm({ redirect }: LoginFormProps) {
  const router = useRouter();
  const { login, loginWithDemo } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Errors, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState<DemoRole | null>(null);

  const busy = submitting || demoLoading !== null;

  function show(field: keyof Errors) {
    return touched[field] ? errors[field] : undefined;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(email, password);
    setErrors(found);
    setTouched({ email: true, password: true });
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      router.push(redirect ?? dashboardPathFor(user));
      router.refresh();
    } catch (err) {
      const message =
        err instanceof AuthError
          ? err.message
          : "Sign-in failed. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin(role: DemoRole, label: string) {
    if (busy) return;
    setDemoLoading(role);
    try {
      const user = await loginWithDemo(role);
      toast.success(`Signed in as Demo ${label} — welcome, ${user.name}!`);
      router.push(redirect ?? dashboardPathFor(user));
      router.refresh();
    } catch (err) {
      const message =
        err instanceof AuthError
          ? err.message
          : "Demo sign-in failed. Please try again.";
      toast.error(message);
    } finally {
      setDemoLoading(null);
    }
  }

  function handleGoogleSuccess(user: User) {
    toast.success(`Welcome back, ${user.name}!`);
    router.push(redirect ?? dashboardPathFor(user));
    router.refresh();
  }

  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-heading">
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sign in to reserve kilograms and follow your batches.
        </p>
      </div>

      {/* Google (GIS ID-token flow; honest fallback when unconfigured) */}
      <GoogleButton onSuccess={handleGoogleSuccess} />

      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px grow bg-border" />
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          or
        </span>
        <span className="h-px grow bg-border" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormField label="Email address" required error={show("email")}>
          {(id) => (
            <input
              id={id}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (touched.email) setErrors(validate(e.target.value, password));
              }}
              onBlur={() => {
                setTouched((t) => ({ ...t, email: true }));
                setErrors(validate(email, password));
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(show("email"))}
              className={inputClasses}
            />
          )}
        </FormField>

        <div className="flex flex-col gap-1.5">
          <FormField
            label="Password"
            required
            error={show("password") && !password ? show("password") : undefined}
          >
            {(id) => (
              <input
                id={id}
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (touched.password)
                    setErrors(validate(email, e.target.value));
                }}
                onBlur={() => {
                  setTouched((t) => ({ ...t, password: true }));
                  setErrors(validate(email, password));
                }}
                placeholder="••••••••"
                aria-invalid={
                  Boolean(show("password")) ||
                  (password !== "" && !passwordIsValid(password))
                }
                className={inputClasses}
              />
            )}
          </FormField>
          {/* Failing rules listed as errors directly under the field. */}
          <PasswordFeedback value={password} />
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <input
              type="checkbox"
              className="size-4 rounded border-border accent-[var(--primary)]"
            />
            Remember me
          </label>
          <Link
            href="/login"
            className="font-semibold text-primary transition-colors hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={busy}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      {/* One-click demo logins — credentials live only in backend env vars */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3" aria-hidden>
          <span className="h-px grow bg-border" />
          <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            or try a demo account
          </span>
          <span className="h-px grow bg-border" />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((item) => {
            const Icon = item.icon;
            const isDemoBusy = demoLoading === item.role;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => handleDemoLogin(item.role, item.label)}
                disabled={busy}
                aria-label={`Sign in as ${item.title}`}
                aria-busy={isDemoBusy}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-semibold text-heading transition-colors hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 sm:flex-col sm:gap-1.5"
              >
                {isDemoBusy ? (
                  <Loader2
                    className="size-4 text-primary-ink motion-safe:animate-spin"
                    aria-hidden
                  />
                ) : (
                  <Icon className="size-4 text-primary-ink" aria-hidden />
                )}
                <span className="whitespace-nowrap">
                  {isDemoBusy ? "Signing in…" : item.title}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          Instant access — demo credentials are verified on the server.
        </p>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        New to KrishiHaat?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="font-semibold text-primary transition-colors hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
