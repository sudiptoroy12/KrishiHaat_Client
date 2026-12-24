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
import { GoogleButton } from "@/components/auth/google-button";
import { dashboardPathFor } from "@/lib/auth";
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
 * Sign-in form: inline validation, real email/password authentication
 * against the existing backend (Better Auth → JWT exchange), loading
 * state on submit and role-based redirect afterwards. The Google button
 * uses the GIS ID-token flow (see google-button.tsx) and is honest when
 * NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured.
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
