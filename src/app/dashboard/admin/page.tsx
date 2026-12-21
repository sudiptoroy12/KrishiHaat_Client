"use client";

/**
 * Admin overview — real API calls only (admin JWT required by the API):
 *   GET  /api/admin/stats         platform KPIs + orders-per-month series
 *   GET  /api/admin/users         operator accounts (role=operator)
 *   PATCH /api/admin/users/:id/verify   verify/unverify a group (admin only)
 */
import { useState } from "react";
import { toast } from "sonner";
import { api, ApiError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { StatCard } from "@/components/dashboard/stat-card";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { User } from "@/types";

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  revenue: number;
  ordersPerMonth: { month: string; orders: number }[];
}

interface AdminUsers {
  users: User[];
  total: number;
}

export default function AdminDashboardPage() {
  const stats = useProtectedFetch<AdminStats>(
    () => api.get<AdminStats>("/admin/stats"),
    []
  );
  const operators = useProtectedFetch<AdminUsers>(
    () => api.get<AdminUsers>("/admin/users?role=operator"),
    []
  );
  const [busyId, setBusyId] = useState<string | null>(null);

  async function toggleVerify(user: User) {
    setBusyId(user._id);
    try {
      await api.patch(`/admin/users/${user._id}/verify`, {
        isVerified: !user.isVerified,
      });
      toast.success(
        user.isVerified
          ? `${user.farmName || user.name} is no longer verified.`
          : `${user.farmName || user.name} verified — their batches can go live.`
      );
      operators.reload();
      stats.reload();
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Verification update failed."
      );
    } finally {
      setBusyId(null);
    }
  }

  const pending = (operators.data?.users ?? []).filter((u) => !u.isVerified);
  const series = stats.data?.ordersPerMonth ?? [];
  const peak = Math.max(1, ...series.map((s) => s.orders));

  return (
    <Container className="flex flex-col gap-8">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          Admin console
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Platform overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Live aggregates from MongoDB — no number here comes from a client.
        </p>
      </div>

      {/* KPIs */}
      {stats.loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}
      {stats.error ? (
        <FetchError error={stats.error} retry={stats.reload} />
      ) : null}
      {stats.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard label="Users" value={stats.data.totalUsers} />
          <StatCard
            label="Operators"
            value={stats.data.totalOperators}
            hint={`${stats.data.pendingOperators} pending verification`}
          />
          <StatCard label="Batches" value={stats.data.totalBatches} />
          <StatCard
            label="Revenue"
            value={formatBDT(stats.data.revenue)}
            hint="Valid payments only"
          />
          <StatCard
            label="Pending"
            value={stats.data.pendingOperators}
            hint="Awaiting your review"
          />
        </div>
      )}

      {/* Orders per month — plain CSS bars, no chart library. */}
      {stats.data && (
        <section className="rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-semibold text-heading">Orders per month</h2>
          <div className="mt-5 flex h-40 items-end gap-1.5 sm:gap-3">
            {series.map((slot) => (
              <div
                key={slot.month}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
                title={`${slot.month}: ${slot.orders} orders`}
              >
                <span className="text-[10px] font-semibold text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
                  {slot.orders}
                </span>
                <div
                  className="w-full rounded-t bg-primary/70 transition-colors group-hover:bg-primary"
                  style={{
                    height: `${Math.max(4, (slot.orders / peak) * 100)}%`,
                  }}
                />
                <span className="text-[10px] text-muted-foreground">
                  {slot.month.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Operator verification queue */}
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold tracking-tight text-heading">
          Operator accounts
        </h2>

        {operators.loading && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-2xl" />
            ))}
          </div>
        )}
        {operators.error ? (
          <FetchError error={operators.error} retry={operators.reload} />
        ) : null}

        {operators.data && (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <ul className="divide-y divide-border">
              {operators.data.users.map((op) => (
                <li
                  key={op._id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-heading">
                      {op.farmName || op.name}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {op.district || "—"}
                      </span>
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {op.email}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge tone={op.isVerified ? "open" : "soon"} dot>
                      {op.isVerified ? "Verified" : "Pending"}
                    </Badge>
                    <Button
                      variant={op.isVerified ? "outline" : "primary"}
                      size="sm"
                      disabled={busyId === op._id}
                      onClick={() => toggleVerify(op)}
                    >
                      {busyId === op._id
                        ? "Saving…"
                        : op.isVerified
                          ? "Revoke"
                          : "Verify"}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            {pending.length === 0 && (
              <p className="p-4 text-sm text-muted-foreground">
                Every operator group is verified — nothing waiting on you.
              </p>
            )}
          </div>
        )}
      </section>
    </Container>
  );
}
