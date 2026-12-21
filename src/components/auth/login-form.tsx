"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormField, inputClasses } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { PasswordFeedback } from "@/components/auth/password-feedback";
import { passwordIsValid } from "@/lib/password";
import { useAuth } from "@/components/auth/auth-provider";
import { dashboardPathFor } from "@/lib/auth";
import { AuthError } from "@/lib/auth-client";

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
 * Sign-in form: inline validation, real email/password authentication
 * against the existing backend (Better Auth → JWT exchange), loading
 * state on submit and role-based redirect afterwards. A Google button is
 * shown but honest — the backend has Google OAuth disabled (no client id).
 */
export function LoginForm({ redirect }: LoginFormProps) {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Errors, boolean>>>({});
  const [submitting, setSubmitting] = useState(false);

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

  function handleGoogle() {
    toast.info("Google sign-in is not available yet.", {
      description:
        "Google OAuth is disabled on the backend — email sign-in works today.",
    });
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

      {/* Google */}
      <button
        type="button"
        onClick={handleGoogle}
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
          disabled={submitting}
        >
          {submitting ? "Signing in…" : "Sign in"}
        </Button>
      </form>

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
