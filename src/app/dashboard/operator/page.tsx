"use client";

/**
 * Verified-operator overview — real API call only:
 *   GET /api/operator/stats   own-batch KPIs computed server-side
 * (Unverified operators never reach this page; the shell gates it.)
 */
import { api } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { useAuth } from "@/components/auth/auth-provider";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { StatCard } from "@/components/dashboard/stat-card";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  kgSold: number;
  revenue: number;
}

export default function OperatorDashboardPage() {
  const { user } = useAuth();

  const stats = useProtectedFetch<OperatorStats>(
    () => api.get<OperatorStats>("/operator/stats"),
    []
  );

  return (
    <Container className="flex flex-col gap-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
            Operator dashboard
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
            {user?.farmName || user?.name}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Batch and revenue numbers straight from the KrishiHaat API.
          </p>
        </div>
        <Badge tone="open" dot>
          Verified group
        </Badge>
      </div>

      {stats.loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}
      {stats.error ? (
        <FetchError error={stats.error} retry={stats.reload} />
      ) : null}
      {stats.data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total batches" value={stats.data.totalBatches} />
          <StatCard
            label="Open batches"
            value={stats.data.openBatches}
            hint="Accepting pre-orders now"
          />
          <StatCard label="Kg sold" value={`${stats.data.kgSold} kg`} />
          <StatCard
            label="Revenue"
            value={formatBDT(stats.data.revenue)}
            hint="Valid payments, refunds excluded"
          />
        </div>
      )}

    <section className="rounded-2xl border border-border bg-surface p-6">
  <h2 className="text-lg font-semibold text-heading">Quick actions</h2>
  <p className="mt-1 text-sm text-muted-foreground">
    Manage your harvest batches, create new listings, and track your
    available produce.
  </p>

  <div className="mt-4 flex flex-wrap gap-3">
    <Button
      href="/dashboard/operator/batches"
      variant="primary"
      size="md"
    >
      Manage My Batches
    </Button>

    <Button
      href="/dashboard/operator/batches/new"
      variant="outline"
      size="md"
    >
      Create New Batch
    </Button>

    <Button href="/batches" variant="ghost" size="md">
      View Marketplace
    </Button>

    <Button href="/dashboard/profile" variant="ghost" size="md">
      Edit Profile
    </Button>
  </div>
</section>
    </Container>
  );
}
