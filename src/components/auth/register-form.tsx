"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { FormField, inputClasses } from "@/components/ui/form-field";
import { Button } from "@/components/ui/button";
import { DISTRICTS } from "@/lib/districts";
import { cn } from "@/lib/utils";
import { PasswordFeedback } from "@/components/auth/password-feedback";
import { passwordIsValid } from "@/lib/password";
import { useAuth } from "@/components/auth/auth-provider";
import { GoogleButton } from "@/components/auth/google-button";
import { dashboardPathFor } from "@/lib/auth";
import { AuthError } from "@/lib/auth-client";
import { assertImageFile, uploadImage, UploadError } from "@/lib/upload";
import type { User } from "@/types";

interface RegisterFormProps {
  redirect?: string;
}

type AccountType = "user" | "operator";

type Fields = {
  name: string;
  email: string;
  phone: string;
  district: string;
  address: string;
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
 * optional address + profile photo (uploaded through the backend to
 * ImgBB), account type (Buyer / Operator) with a conditional farm-name
 * field and inline password-rule errors. A valid submit creates the REAL
 * account on the existing backend (Better Auth), auto-signs-in via the
 * JWT exchange and redirects by role — new operators always land
 * unverified. Google sign-up uses the GIS ID-token flow.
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
    address: "",
    farmName: "",
    password: "",
  });
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  // Profile photo: picked locally, validated immediately, uploaded to
  // ImgBB on submit — only the returned URL is stored on the account.
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoPreviewRef = useRef<string | null>(null);

  function setPreview(url: string | null) {
    if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    photoPreviewRef.current = url;
    setPhotoPreview(url);
  }

  // Revoke the last blob URL when the form unmounts (route change).
  useEffect(
    () => () => {
      if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    },
    []
  );

  function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPreview(null);
      setPhotoFile(null);
      setPhotoError(null);
      return;
    }
    try {
      assertImageFile(file); // same rules as the server (lib/upload.ts)
    } catch (err) {
      setPreview(null);
      setPhotoFile(null);
      setPhotoError(
        err instanceof UploadError ? err.message : "That file can't be used."
      );
      e.target.value = ""; // allow re-picking the same file
      return;
    }
    setPreview(URL.createObjectURL(file));
    setPhotoFile(file);
    setPhotoError(null);
  }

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
      // Upload the photo first; only the hosted URL travels onward.
      let image: string | undefined;
      if (photoFile) {
        try {
          image = await uploadImage(photoFile);
        } catch (err) {
          toast.error(
            err instanceof UploadError
              ? err.message
              : "Photo upload failed. Please try again."
          );
          return;
        }
      }

      const user = await register({
        name: fields.name,
        email: fields.email,
        password: fields.password,
        phone: fields.phone,
        district: fields.district,
        role: accountType,
        farmName: accountType === "operator" ? fields.farmName : undefined,
        address: fields.address.trim() || undefined,
        image,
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

  function handleGoogleSuccess(user: User) {
    toast.success(`Welcome, ${user.name}!`);
    router.push(redirect ?? dashboardPathFor(user));
    router.refresh();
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

      {/* Google (GIS ID-token flow; honest fallback when unconfigured) */}
      <GoogleButton onSuccess={handleGoogleSuccess} />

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

        {/* Optional address — captured at sign-up, editable later in Profile */}
        <FormField
          label={accountType === "operator" ? "Farm address" : "Delivery address"}
          error={showError("address")}
          hint={
            accountType === "operator"
              ? "Optional — where buyers can reach your farm."
              : "Optional — where your harvest batches will be delivered."
          }
        >
          {(id) => (
            <input
              id={id}
              type="text"
              autoComplete="street-address"
              value={fields.address}
              onChange={(e) => update("address", e.target.value)}
              onBlur={() => blur("address")}
              placeholder={
                accountType === "operator"
                  ? "Village / road, district"
                  : "House, road, area, district"
              }
              className={inputClasses}
            />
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

        {/* Profile photo (optional) — uploaded to ImgBB on submit */}
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-heading">
            Profile photo
          </span>
          <div className="flex items-center gap-4">
            <div className="size-16 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
              {photoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview}
                  alt="Selected profile photo preview"
                  className="size-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="flex size-full items-center justify-center text-2xl"
                >
                  👤
                </span>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-1">
              <label
                htmlFor="register-photo"
                className="inline-flex w-fit cursor-pointer items-center rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-heading transition-colors hover:border-primary hover:bg-muted focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-1 focus-within:ring-offset-background"
              >
                Choose photo
              </label>
              <input
                id="register-photo"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="sr-only"
                onChange={handlePhotoChange}
                aria-describedby="register-photo-hint"
              />
              <p
                id="register-photo-hint"
                className="truncate text-xs text-muted-foreground"
              >
                {photoFile
                  ? photoFile.name
                  : "Optional — JPEG, PNG or WebP up to 10MB."}
              </p>
              {photoError && (
                <p role="alert" className="text-xs font-medium text-danger">
                  {photoError}
                </p>
              )}
            </div>
          </div>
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
