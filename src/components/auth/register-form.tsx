"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { FormField, inputClasses } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { DISTRICTS } from "@/lib/districts";
import { cn } from "@/lib/utils";
import { PasswordFeedback } from "@/components/auth/password-feedback";
import { passwordIsValid } from "@/lib/password";
import { useAuth } from "@/components/auth/auth-provider";
import { dashboardPathFor } from "@/lib/auth";
import { AuthError } from "@/lib/auth-client";

interface RegisterFormProps {
  redirect?: string;
}

type AccountType = "user" | "operator";

type Fields = {
  name: string;
  email: string;
  phone: string;
  district: string;
  farmName: string;
  password: string;
};

type Errors = Partial<Record<keyof Fields | "accountType", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** BD mobile: 013–019 + 8 digits. */
const PHONE_RE = /^01[3-9]\d{8}$/;

function validate(f: Fields, accountType: AccountType): Errors {
  const errors: Errors = {};
  if (!f.name.trim()) errors.name = "Enter your full name.";
  else if (f.name.trim().length < 3)
    errors.name = "Name must be at least 3 characters.";

  if (!f.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(f.email.trim()))
    errors.email = "That doesn’t look like a valid email address.";

  if (!f.phone.trim()) errors.phone = "Enter your mobile number.";
  else if (!PHONE_RE.test(f.phone.trim()))
    errors.phone = "Use the format 017XXXXXXXX (11 digits).";

  if (!f.district) errors.district = "Choose your district.";

  if (accountType === "operator" && !f.farmName.trim())
    errors.farmName = "Enter your farm or group name.";

  if (!f.password) errors.password = "Choose a password.";
  else if (!passwordIsValid(f.password))
    errors.password = "Password does not meet all requirements yet.";

  return errors;
}

/**
 * Registration form: personal details, district dropdown (all 64),
 * account type (Buyer / Operator) with a conditional farm-name field and
 * inline password-rule errors. A valid submit creates the REAL account on
 * the existing backend (Better Auth), auto-signs-in via the JWT exchange
 * and redirects by role — new operators always land unverified.
 */
export function RegisterForm({ redirect }: RegisterFormProps) {
  const router = useRouter();
  const { register } = useAuth();
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [fields, setFields] = useState<Fields>({
    name: "",
    email: "",
    phone: "",
    district: "",
    farmName: "",
    password: "",
  });
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  const showError = (key: keyof Fields) =>
    (touched[key] || submitted) ? errors[key] : undefined;

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    const next = { ...fields, [key]: value };
    setFields(next);
    if (touched[key] || submitted) setErrors(validate(next, accountType));
  }

  function blur(key: keyof Fields) {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(fields, accountType));
  }

  function selectAccountType(type: AccountType) {
    setAccountType(type);
    if (touched.farmName || submitted)
      setErrors(validate(fields, type));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    const found = validate(fields, accountType);
    setErrors(found);
    setTouched({
      name: true,
      email: true,
      phone: true,
      district: true,
      farmName: true,
      password: true,
    });
    if (Object.keys(found).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: fields.name,
        email: fields.email,
        password: fields.password,
        phone: fields.phone,
        district: fields.district,
        role: accountType,
        farmName: accountType === "operator" ? fields.farmName : undefined,
      });
      toast.success(
        accountType === "operator"
          ? "Operator account created — pending admin verification."
          : "Account created — welcome to KrishiHaat!",
        {
          description:
            accountType === "operator"
              ? "You can sign in now, but listings unlock once an admin verifies your group."
              : undefined,
        }
      );
      router.push(redirect ?? dashboardPathFor(user));
      router.refresh();
    } catch (err) {
      const message =
        err instanceof AuthError
          ? err.message
          : "Registration failed. Please try again.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  const typeOptions: { value: AccountType; title: string; body: string; icon: string }[] = [
    {
      value: "user",
      title: "Buyer",
      body: "Reserve kilograms from open harvest batches.",
      icon: "🛒",
    },
    {
      value: "operator",
      title: "Operator",
      body: "List your farm's harvest as a pre-order batch.",
      icon: "🚜",
    },
  ];

  return (
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight text-heading">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Free to join — start reserving this season&apos;s harvest.
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          toast.info("Google sign-up is not available yet.", {
            description:
              "Google OAuth is disabled on the backend — email sign-up works today.",
          })
        }
        className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-lg border border-border bg-surface px-5 text-sm font-semibold text-heading transition-colors hover:border-primary hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:ring-offset-background"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
          <path fill="#4285F4" d="M23.52 12.27c0-.84-.08-1.65-.22-2.43H12v4.6h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.86c2.26-2.08 3.6-5.15 3.6-8.79Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-3c-1.07.72-2.44 1.14-4.08 1.14-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.27 14.27A7.21 7.21 0 0 1 4.9 12c0-.79.14-1.56.37-2.27v-3.1H1.29A12 12 0 0 0 0 12c0 1.93.46 3.75 1.29 5.37l3.98-3.1Z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.63l3.98 3.1C6.22 6.87 8.87 4.75 12 4.75Z" />
        </svg>
        Continue with Google
      </button>

      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px grow bg-border" />
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          or sign up with email
        </span>
        <span className="h-px grow bg-border" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {/* Account type */}
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-heading">
            Account type<span aria-hidden className="ml-0.5 text-danger">*</span>
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {typeOptions.map((opt) => {
              const active = accountType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => selectAccountType(opt.value)}
                  className={cn(
                    "rounded-xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:ring-offset-background",
                    active
                      ? "border-primary bg-primary/10 shadow-sm"
                      : "border-border bg-surface hover:border-primary/50"
                  )}
                >
                  <span className="text-lg" aria-hidden>
                    {opt.icon}
                  </span>
                  <span className="mt-1 block text-sm font-bold text-heading">
                    {opt.title}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">
                    {opt.body}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <FormField label="Full name" required error={showError("name")}>
          {(id) => (
            <input
              id={id}
              type="text"
              autoComplete="name"
              value={fields.name}
              onChange={(e) => update("name", e.target.value)}
              onBlur={() => blur("name")}
              placeholder="Your full name"
              aria-invalid={Boolean(showError("name"))}
              className={inputClasses}
            />
          )}
        </FormField>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Email" required error={showError("email")}>
            {(id) => (
              <input
                id={id}
                type="email"
                autoComplete="email"
                value={fields.email}
                onChange={(e) => update("email", e.target.value)}
                onBlur={() => blur("email")}
                placeholder="you@example.com"
                aria-invalid={Boolean(showError("email"))}
                className={inputClasses}
              />
            )}
          </FormField>

          <FormField label="Mobile number" required error={showError("phone")}>
            {(id) => (
              <input
                id={id}
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                value={fields.phone}
                onChange={(e) => update("phone", e.target.value.replace(/[^\d]/g, ""))}
                onBlur={() => blur("phone")}
                placeholder="017XXXXXXXX"
                aria-invalid={Boolean(showError("phone"))}
                className={inputClasses}
              />
            )}
          </FormField>
        </div>

        <FormField
          label={accountType === "operator" ? "Farm district" : "Delivery district"}
          required
          error={showError("district")}
          hint={
            accountType === "operator"
              ? "Where your farm or group is based."
              : "Where your harvest batches will be delivered."
          }
        >
          {(id) => (
            <select
              id={id}
              value={fields.district}
              onChange={(e) => update("district", e.target.value)}
              onBlur={() => blur("district")}
              aria-invalid={Boolean(showError("district"))}
              className={inputClasses}
            >
              <option value="">Select a district (64)</option>
              {DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          )}
        </FormField>

        {/* Conditional: operators must name their farm */}
        {accountType === "operator" && (
          <FormField
            label="Farm / group name"
            required
            error={showError("farmName")}
            hint="Shown to buyers on every batch you post."
          >
            {(id) => (
              <input
                id={id}
                type="text"
                value={fields.farmName}
                onChange={(e) => update("farmName", e.target.value)}
                onBlur={() => blur("farmName")}
                placeholder="e.g. Rajshahi Mango Growers Cooperative"
                aria-invalid={Boolean(showError("farmName"))}
                className={inputClasses}
              />
            )}
          </FormField>
        )}

        {/* Password — failing rules surface as inline errors below */}
        <div className="flex flex-col gap-1.5">
          <FormField
            label="Password"
            required
            error={
              showError("password") && !fields.password
                ? showError("password")
                : undefined
            }
          >
            {(id) => (
              <input
                id={id}
                type="password"
                autoComplete="new-password"
                value={fields.password}
                onChange={(e) => update("password", e.target.value)}
                onBlur={() => blur("password")}
                placeholder="••••••••"
                aria-invalid={
                  Boolean(showError("password")) ||
                  (fields.password !== "" && !passwordIsValid(fields.password))
                }
                className={inputClasses}
              />
            )}
          </FormField>
          <PasswordFeedback value={fields.password} />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={submitting}
        >
          {submitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already registered?{" "}
        <Link
          href={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
          className="font-semibold text-primary transition-colors hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
