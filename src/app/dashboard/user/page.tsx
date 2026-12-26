
"use client";

/**
 * Buyer overview — real API calls only:
 *   GET /api/user/stats   KPIs computed server-side from this buyer's orders
 *   GET /api/orders/my    the buyer's own orders (ownership via JWT email)
 */
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useAuth } from "@/components/auth/auth-provider";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { StatCard } from "@/components/dashboard/stat-card";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { CreditCard } from "lucide-react";
import type { Order, OrderStatus } from "@/types";

interface UserStats {
  totalOrders: number;
  activeOrders: number;
  totalKg: number;
  totalSpent: number;
}

interface MyOrders {
  orders: Order[];
  total: number;
}

const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: "soon",
  confirmed: "open",
  dispatched: "info",
  delivered: "closed",
  failed: "danger",
  cancelled: "neutral",
};

export default function UserDashboardPage() {
  const { user } = useAuth();

  const stats = useProtectedFetch<UserStats>(
    () => api.get<UserStats>("/user/stats"),
    []
  );
  const orders = useProtectedFetch<MyOrders>(
    () => api.get<MyOrders>("/orders/my"),
    []
  );

  const recent = orders.data?.orders.slice(0, 5) ?? [];

  return (
    <Container className="flex flex-col gap-8">
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          Buyer dashboard
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Welcome back, {user?.name ?? "there"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your orders and purchases, calculated by the KrishiHaat API.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <Button href="/dashboard/user/orders" variant="primary" size="md">
            My Orders
          </Button>
          <Button
            href="/dashboard/user/payments"
            variant="outline"
            size="md"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Payment History
          </Button>
        </div>
      </div>

      {/* KPIs */}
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
          <StatCard label="Total orders" value={stats.data.totalOrders} />
          <StatCard
            label="Active orders"
            value={stats.data.activeOrders}
            hint="Confirmed or dispatched"
          />
          <StatCard label="Purchased" value={`${stats.data.totalKg} kg`} />
          <StatCard
            label="Total spent"
            value={formatBDT(stats.data.totalSpent)}
            hint="Captured payments only"
          />
        </div>
      )}

      {/* Recent orders */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight text-heading">
            Recent orders
          </h2>
          <Button href="/batches" variant="outline" size="sm">
            Reserve more
          </Button>
        </div>

        {orders.loading && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        )}
        {orders.error ? (
          <FetchError error={orders.error} retry={orders.reload} />
        ) : null}
        {orders.data && recent.length === 0 && (
          <EmptyState
            emoji="🧺"
            title="No orders yet"
            description="When you reserve kilograms from an open harvest batch, it will show up here."
            action={
              <Button href="/batches" variant="primary" size="md">
                Browse harvest batches
              </Button>
            }
          />
        )}
        {recent.length > 0 && (
          <ul className="flex flex-col gap-3">
            {recent.map((order) => (
              <li
                key={order._id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-heading">
                    {order.batchTitle}
                  </p>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {order.quantityKg} kg · {formatBDT(order.totalAmount)} ·{" "}
                    {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={STATUS_TONE[order.status]} dot>
                    {order.status}
                  </Badge>
                  <Badge tone="neutral">{order.paymentStatus}</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
