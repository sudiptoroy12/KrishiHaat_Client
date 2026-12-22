
"use client";

import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Search,
  Users,
  UserRound,
  ShieldCheck,
  Eye,
  X,
  LoaderCircle,
} from "lucide-react";

import { api } from "@/lib/api";
import type { User, Role } from "@/types";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";

interface AdminUsersResponse {
  users: User[];
  total: number;
}

type VerificationFilter = "all" | "verified" | "pending";

const ROLE_LABELS: Record<Role, string> = {
  user: "User",
  operator: "Operator",
  admin: "Admin",
};

export default function AdminUsersPage() {
  const fetchUsers = useCallback(
    () => api.get<AdminUsersResponse>("/admin/users"),
    []
  );

  const { data, error, loading, reload } =
    useProtectedFetch<AdminUsersResponse>(fetchUsers, []);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | Role>("all");
  const [verificationFilter, setVerificationFilter] =
    useState<VerificationFilter>("all");

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
const users = useMemo(() => data?.users ?? [], [data?.users]);

  const filteredUsers = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(normalizedSearch) ||
        user.email.toLowerCase().includes(normalizedSearch);

      const matchesRole =
        roleFilter === "all" || user.role === roleFilter;

      const matchesVerification =
        verificationFilter === "all" ||
        (verificationFilter === "verified" && user.isVerified) ||
        (verificationFilter === "pending" && !user.isVerified);

      return matchesSearch && matchesRole && matchesVerification;
    });
  }, [users, search, roleFilter, verificationFilter]);

  const operatorCount = users.filter(
    (user) => user.role === "operator"
  ).length;

  const pendingCount = users.filter(
    (user) => user.role === "operator" && !user.isVerified
  ).length;

  async function handleVerification(user: User) {
    if (user.role !== "operator") return;

    const nextStatus = !user.isVerified;
    setUpdatingId(user._id);

    try {
      await api.patch(`/admin/users/${user._id}/verify`, {
        isVerified: nextStatus,
      });

      toast.success(
        nextStatus
          ? `${user.name} has been verified.`
          : `${user.name} verification has been revoked.`
      );

      if (selectedUser?._id === user._id) {
        setSelectedUser({ ...user, isVerified: nextStatus });
      }

      await reload();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to update operator verification."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  function formatRegistrationDate(date: string) {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Not available";

    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(parsed);
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="space-y-7">
        {/* Header */}
        <div>
          <p className="text-sm font-medium text-primary">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold text-heading sm:text-3xl">
            User Management
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View registered accounts and manage operator verification.
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total Users"
            value={users.length}
            icon={<Users className="h-5 w-5" />}
          />

          <SummaryCard
            label="Operators"
            value={operatorCount}
            icon={<UserRound className="h-5 w-5" />}
          />

          <SummaryCard
            label="Pending Verification"
            value={pendingCount}
            icon={<ShieldCheck className="h-5 w-5" />}
          />
        </div>

        {/* Search and filters */}
        <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-[1fr_180px_200px]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-border bg-background py-3 pl-10 pr-4 text-sm text-heading outline-none focus:border-primary"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) =>
              setRoleFilter(event.target.value as "all" | Role)
            }
            className="rounded-lg border border-border bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All roles</option>
            <option value="user">Users</option>
            <option value="operator">Operators</option>
            <option value="admin">Admins</option>
          </select>

          <select
            value={verificationFilter}
            onChange={(event) =>
              setVerificationFilter(
                event.target.value as VerificationFilter
              )
            }
            className="rounded-lg border border-border bg-background px-3 py-3 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All verification statuses</option>
            <option value="verified">Verified</option>
            <option value="pending">Not verified</option>
          </select>
        </div>

        {/* User list */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-heading">
              Registered Accounts
            </h2>
            <span className="text-sm text-muted-foreground">
              {filteredUsers.length} results
            </span>
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="h-20 animate-pulse rounded-xl border border-border bg-surface"
                />
              ))}
            </div>
          ) : error ? (
            <FetchError error={error} retry={reload} />
          ) : filteredUsers.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-14 text-center">
              <Users className="mx-auto h-10 w-10 text-muted-foreground" />
              <h3 className="mt-3 font-semibold text-heading">
                No users found
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-surface">
              <div className="divide-y divide-border">
                {filteredUsers.map((user) => (
                  <UserRow
                    key={user._id}
                    user={user}
                    updating={updatingId === user._id}
                    onView={() => setSelectedUser(user)}
                    onToggleVerification={() =>
                      handleVerification(user)
                    }
                    formatDate={formatRegistrationDate}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* User details modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedUser(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-details-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2
                  id="user-details-title"
                  className="text-xl font-bold text-heading"
                >
                  User Details
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Account information and registration details.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                aria-label="Close user details"
                className="rounded-lg p-2 text-muted-foreground hover:bg-background"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-4">
              {selectedUser.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selectedUser.image}
                  alt={selectedUser.name}
                  className="h-14 w-14 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="h-7 w-7" />
                </div>
              )}

              <div className="min-w-0">
                <h3 className="truncate font-semibold text-heading">
                  {selectedUser.name}
                </h3>
                <p className="truncate text-sm text-muted-foreground">
                  {selectedUser.email}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <DetailRow
                label="Role"
                value={ROLE_LABELS[selectedUser.role]}
              />

              <DetailRow
                label="Verification"
                value={
                  selectedUser.role === "operator"
                    ? selectedUser.isVerified
                      ? "Verified"
                      : "Pending"
                    : "Not applicable"
                }
              />

              <DetailRow
                label="Phone"
                value={selectedUser.phone || "Not provided"}
              />

              <DetailRow
                label="District"
                value={selectedUser.district || "Not provided"}
              />

              <DetailRow
                label="Address"
                value={selectedUser.address || "Not provided"}
              />

              {selectedUser.role === "operator" && (
                <DetailRow
                  label="Farm Name"
                  value={selectedUser.farmName || "Not provided"}
                />
              )}

              <DetailRow
                label="Registered"
                value={formatRegistrationDate(selectedUser.createdAt)}
              />
            </div>

            {selectedUser.role === "operator" && (
              <button
                type="button"
                disabled={updatingId === selectedUser._id}
                onClick={() => handleVerification(selectedUser)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {updatingId === selectedUser._id && (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                )}
                {selectedUser.isVerified
                  ? "Revoke Verification"
                  : "Verify Operator"}
              </button>
            )}
          </div>
        </div>
      )}
    </Container>
  );
}

function SummaryCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="text-primary">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-bold text-heading">{value}</p>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-border pb-3 sm:flex-row sm:justify-between sm:gap-4">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="break-words text-sm font-medium text-heading sm:text-right">
        {value}
      </span>
    </div>
  );
}

function UserRow({
  user,
  updating,
  onView,
  onToggleVerification,
  formatDate,
}: {
  user: User;
  updating: boolean;
  onView: () => void;
  onToggleVerification: () => void;
  formatDate: (date: string) => string;
}) {
  return (
    <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
      <div className="flex min-w-0 items-center gap-3">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.image}
            alt={user.name}
            className="h-11 w-11 shrink-0 rounded-full border border-border object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserRound className="h-5 w-5" />
          </div>
        )}

        <div className="min-w-0">
          <p className="truncate font-semibold text-heading">
            {user.name}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {user.email}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Joined {formatDate(user.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
        <Badge tone={user.role === "operator" ? "info" : "neutral"}>
          {ROLE_LABELS[user.role]}
        </Badge>

        {user.role === "operator" && (
          <Badge tone={user.isVerified ? "open" : "soon"}>
            {user.isVerified ? "Verified" : "Pending"}
          </Badge>
        )}

        <button
          type="button"
          onClick={onView}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-heading transition hover:bg-background"
        >
          <Eye className="h-3.5 w-3.5" />
          Details
        </button>

        {user.role === "operator" && (
          <button
            type="button"
            disabled={updating}
            onClick={onToggleVerification}
            className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-heading transition hover:bg-background disabled:opacity-50"
          >
            {updating
              ? "Updating..."
              : user.isVerified
                ? "Unverify"
                : "Verify"}
          </button>
        )}
      </div>
    </div>
  );
}
