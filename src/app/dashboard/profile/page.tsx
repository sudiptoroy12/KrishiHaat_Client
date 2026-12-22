
"use client";

import { useState } from "react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { DISTRICTS } from "@/lib/districts";
import { useAuth } from "@/components/auth/auth-provider";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/types";

interface ProfileForm {
  name: string;
  phone: string;
  district: string;
  address: string;
  farmName: string;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-baseline sm:gap-6">
      <dt className="w-44 shrink-0 text-sm font-semibold text-muted-foreground">
        {label}
      </dt>
      <dd className="text-sm text-heading">{value || "—"}</dd>
    </div>
  );
}

const fieldClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-heading outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

const labelClass = "mb-1.5 block text-sm font-medium text-heading";

export default function ProfilePage() {
  const { user: sessionUser } = useAuth();

  const profile = useProtectedFetch<{ user: User }>(
    () => api.get<{ user: User }>("/profile"),
    []
  );

  const [overrides, setOverrides] = useState<Partial<ProfileForm>>({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success"
  );

  const user = profile.data?.user ?? sessionUser;

  const formValues: ProfileForm = {
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    district: user?.district ?? "",
    address: user?.address ?? "",
    farmName: user?.farmName ?? "",
    ...overrides,
  };

  function updateField<K extends keyof ProfileForm>(
    key: K,
    value: ProfileForm[K]
  ) {
    setOverrides((previous) => ({ ...previous, [key]: value }));
    setMessage("");
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setMessage("");

    try {
      const payload: ProfileForm = {
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        district: formValues.district,
        address: formValues.address.trim(),
        farmName: formValues.farmName.trim(),
      };

      await api.patch<{ user: User }>("/profile", payload);

      setOverrides({});
      setMessageType("success");
      setMessage("Your profile has been updated successfully.");
      profile.reload();
    } catch (error) {
      setMessageType("error");
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to update your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setOverrides({});
    setMessage("");
  }

  return (
    <Container className="max-w-3xl">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          Your account
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Profile
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          View and update your personal information.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-sm">
        {profile.loading && (
          <div className="flex flex-col gap-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}

        {profile.error ? (
          <FetchError error={profile.error} retry={profile.reload} />
        ) : null}

        {user && !profile.loading && (
          <>
            <div className="flex items-center gap-4 border-b border-border pb-5">
              <span
                aria-hidden
                className="grid size-14 place-items-center rounded-full bg-primary/15 text-xl font-bold text-primary"
              >
                {user.name.charAt(0).toUpperCase()}
              </span>

              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-heading">
                  {user.name}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      user.role === "admin"
                        ? "info"
                        : user.role === "operator"
                          ? user.isVerified
                            ? "open"
                            : "soon"
                          : "neutral"
                    }
                  >
                    {user.role === "user" ? "Buyer" : user.role}
                  </Badge>

                  {user.role === "operator" && (
                    <Badge tone={user.isVerified ? "open" : "soon"} dot>
                      {user.isVerified ? "Verified" : "Pending verification"}
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="profile-name" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="profile-name"
                    className={fieldClass}
                    value={formValues.name}
                    onChange={(event) =>
                      updateField("name", event.target.value)
                    }
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="profile-email" className={labelClass}>
                    Email address
                  </label>
                  <input
                    id="profile-email"
                    className={`${fieldClass} cursor-not-allowed opacity-70`}
                    value={user.email}
                    disabled
                    readOnly
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Email address cannot be changed here.
                  </p>
                </div>

                <div>
                  <label htmlFor="profile-phone" className={labelClass}>
                    Phone number
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    className={fieldClass}
                    value={formValues.phone}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                    maxLength={20}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div>
                  <label htmlFor="profile-district" className={labelClass}>
                    District
                  </label>
                  <select
                    id="profile-district"
                    className={fieldClass}
                    value={formValues.district}
                    onChange={(event) =>
                      updateField("district", event.target.value)
                    }
                  >
                    <option value="">Select district</option>
                    {DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="profile-address" className={labelClass}>
                    Delivery address
                  </label>
                  <textarea
                    id="profile-address"
                    className={`${fieldClass} min-h-24 resize-y`}
                    value={formValues.address}
                    onChange={(event) =>
                      updateField("address", event.target.value)
                    }
                    maxLength={300}
                    placeholder="Enter your village, road, area or full address"
                  />
                </div>

                {user.role === "operator" && (
                  <div className="sm:col-span-2">
                    <label htmlFor="profile-farm" className={labelClass}>
                      Farm / group name
                    </label>
                    <input
                      id="profile-farm"
                      className={fieldClass}
                      value={formValues.farmName}
                      onChange={(event) =>
                        updateField("farmName", event.target.value)
                      }
                      maxLength={100}
                      placeholder="Enter your farm or group name"
                    />
                  </div>
                )}
              </div>

              {message && (
                <p
                  role="status"
                  className={`mt-5 rounded-lg border px-3 py-2.5 text-sm ${
                    messageType === "success"
                      ? "border-primary/30 bg-primary/5 text-primary"
                      : "border-red-500/30 bg-red-500/5 text-red-600"
                  }`}
                >
                  {message}
                </p>
              )}

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving || Object.keys(overrides).length === 0}
                  className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-heading transition hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Reset
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>

            <dl className="mt-6 divide-y divide-border border-t border-border">
              <Row
                label="Member since"
                value={user.createdAt ? formatDate(user.createdAt) : ""}
              />
            </dl>

            <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">
              Your role and verification status are managed by KrishiHaat
              admins. They cannot be changed from this page.
            </p>
          </>
        )}
      </div>
    </Container>
  );
}
