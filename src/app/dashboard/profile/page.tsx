
"use client";

import { useEffect, useRef, useState } from "react";

import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { DISTRICTS } from "@/lib/districts";
import { useAuth } from "@/components/auth/auth-provider";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { assertImageFile, uploadImage, UploadError } from "@/lib/upload";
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
  const { user: sessionUser, updateUser } = useAuth();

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

  // A newly picked photo is STAGED like every other edit here: it only
  // reaches the server when Save Changes runs (upload → ImgBB URL →
  // PATCH /profile). Only the URL is ever stored, never the bytes.
  const [pendingPhoto, setPendingPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  // Remember WHICH src failed to load — deriving "broken" from it means a
  // new src (fresh upload / reload) is tried again without any
  // state-reset effect.
  const [brokenAvatarSrc, setBrokenAvatarSrc] = useState<string | null>(null);
  const photoPreviewRef = useRef<string | null>(null);

  function setPreview(url: string | null) {
    if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    photoPreviewRef.current = url;
    setPhotoPreview(url);
  }

  // Revoke the staged blob URL when the page unmounts.
  useEffect(
    () => () => {
      if (photoPreviewRef.current) URL.revokeObjectURL(photoPreviewRef.current);
    },
    []
  );

  const avatarSrc = photoPreview ?? user?.image ?? "";
  const avatarBroken = brokenAvatarSrc !== null && brokenAvatarSrc === avatarSrc;

  function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) return;
    try {
      assertImageFile(file); // same rules as the server (lib/upload.ts)
    } catch (err) {
      setMessageType("error");
      setMessage(
        err instanceof UploadError ? err.message : "That file can't be used."
      );
      event.target.value = "";
      return;
    }
    setPreview(URL.createObjectURL(file));
    setPendingPhoto(file);
    setMessage("");
  }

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
      // Stage 1: host a picked photo (if any) and keep only its URL.
      let image: string | undefined;
      if (pendingPhoto) {
        try {
          image = await uploadImage(pendingPhoto);
        } catch (err) {
          setMessageType("error");
          setMessage(
            err instanceof UploadError
              ? err.message
              : "Photo upload failed. Please try again."
          );
          return;
        }
      }

      const payload: ProfileForm & { image?: string } = {
        name: formValues.name.trim(),
        phone: formValues.phone.trim(),
        district: formValues.district,
        address: formValues.address.trim(),
        farmName: formValues.farmName.trim(),
        ...(image ? { image } : {}),
      };

      const { user: updated } = await api.patch<{ user: User }>(
        "/profile",
        payload
      );

      // Sync the session (localStorage + auth context) with the SAVED user
      // so the navbar/dashboard show the new name and photo immediately —
      // skipped entirely when the request fails (it's inside try, after
      // the await) and no extra API call: we reuse the PATCH response.
      updateUser(updated);

      setPendingPhoto(null);
      setPreview(null);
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
    setPendingPhoto(null);
    setPreview(null);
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
            <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
              <span
                aria-hidden
                className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/15 text-xl font-bold text-primary"
              >
                {user.name.charAt(0).toUpperCase()}
                {avatarSrc && !avatarBroken && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarSrc}
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                    onError={() => setBrokenAvatarSrc(avatarSrc)}
                  />
                )}
              </span>

              <div className="min-w-0 flex-1">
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

              <label
                htmlFor="profile-photo"
                className="shrink-0 cursor-pointer rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-heading transition-colors hover:border-primary hover:bg-muted focus-within:ring-2 focus-within:ring-primary focus-within:ring-offset-1 focus-within:ring-offset-background"
              >
                {pendingPhoto ? "Change photo" : user.image ? "Update photo" : "Add photo"}
                <input
                  id="profile-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="sr-only"
                  onChange={handlePhotoChange}
                />
              </label>
            </div>

            {pendingPhoto && (
              <p className="mt-3 text-xs text-muted-foreground">
                New photo staged — it uploads when you press{" "}
                <span className="font-semibold text-heading">Save Changes</span>.
              </p>
            )}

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
                  disabled={
                    saving ||
                    (Object.keys(overrides).length === 0 && !pendingPhoto)
                  }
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
