"use client";

/**
 * Profile — real API call only:
 *   GET /api/profile   the canonical public user behind the JWT
 * (Read-only by design: role and isVerified are never editable from a
 * profile payload — the backend whitelists fields anyway.)
 */
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/components/auth/auth-provider";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import type { User } from "@/types";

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

export default function ProfilePage() {
  const { user: sessionUser } = useAuth();

  const profile = useProtectedFetch<{ user: User }>(
    () => api.get<{ user: User }>("/profile"),
    []
  );

  const user = profile.data?.user ?? sessionUser;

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
          Fetched live from <code className="font-mono">GET /api/profile</code>{" "}
          with your JWT.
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

            <dl className="divide-y divide-border">
              <Row label="Email" value={user.email} />
              <Row label="Phone" value={user.phone ?? ""} />
              <Row label="District" value={user.district ?? ""} />
              <Row label="Address" value={user.address ?? ""} />
              {user.role === "operator" && (
                <Row label="Farm / group" value={user.farmName ?? ""} />
              )}
              <Row
                label="Member since"
                value={user.createdAt ? formatDate(user.createdAt) : ""}
              />
            </dl>

            <p className="mt-4 border-t border-border pt-4 text-xs text-muted-foreground">
              Role and verification status are managed by KrishiHaat admins —
              they can&apos;t be changed from this page (or any client).
            </p>
          </>
        )}
      </div>
    </Container>
  );
}
