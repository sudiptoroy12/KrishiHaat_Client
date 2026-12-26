
"use client";

/**
 * My Orders — every pre-order placed by the signed-in buyer.
 *   GET /api/orders/my   ownership scoped by the JWT email (server-side)
 *
 * Filter per spec: All / Confirmed / Dispatched / Delivered / Cancelled /
 * Failed. Pending orders intentionally appear only under "All".
 * Each order status gets its own theme-token badge tone (6 tones, 6 statuses).
 */
import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import type { Order, OrderStatus, PaymentStatus } from "@/types";

interface MyOrders {
  orders: Order[];
  total: number;
}

/** One distinct theme-token tone per order status — no hardcoded colors. */
const STATUS_TONE: Record<OrderStatus, BadgeTone> = {
  pending: "soon",
  confirmed: "open",
  dispatched: "info",
  delivered: "closed",
  cancelled: "neutral",
  failed: "danger",
};

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  dispatched: "Dispatched",
  delivered: "Delivered",
  cancelled: "Cancelled",
  failed: "Failed",
};

/** Payment badge: Unpaid / Paid / Refund pending (+ refund outcomes). */
const PAYMENT_TONE: Record<PaymentStatus, BadgeTone> = {
  unpaid: "neutral",
  paid: "open",
  refund_pending: "soon",
  refunded: "info",
  refund_failed: "danger",
};

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  refund_pending: "Refund pending",
  refunded: "Refunded",
  refund_failed: "Refund failed",
};

const FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All orders" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
];

export default function UserOrdersPage() {
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, loading, error, reload } = useProtectedFetch<MyOrders>(
    () => api.get<MyOrders>("/orders/my"),
    []
  );

  const orders = useMemo(() => data?.orders ?? [], [data?.orders]);

  const filteredOrders = useMemo(
    () =>
      statusFilter === "all"
        ? orders
        : orders.filter((order) => order.status === statusFilter),
    [orders, statusFilter]
  );

  return (
    <Container className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Buyer dashboard
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          My Orders
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Every harvest you have reserved, with its order and payment status.
        </p>
      </div>

      {/* Filter */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">Status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-primary"
            >
              {FILTERS.map((filter) => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </label>

          <p className="text-xs text-muted-foreground">
            {loading
              ? "Loading orders…"
              : `${filteredOrders.length} ${
                  filteredOrders.length === 1 ? "order" : "orders"
                } found`}
          </p>
        </div>
      </section>

      {/* States: loading */}
      {loading && (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      )}

      {/* States: error */}
      {error ? <FetchError error={error} retry={reload} /> : null}

      {/* States: empty (no orders at all) */}
      {!loading && !error && orders.length === 0 && (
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

      {/* States: empty (filter matches nothing) */}
      {!loading && !error && orders.length > 0 && filteredOrders.length === 0 && (
        <EmptyState
          emoji="🔍"
          title="No matching orders"
          description={`You have no orders with the status "${FILTERS.find((f) => f.value === statusFilter)?.label ?? statusFilter}".`}
          action={
            <Button
              variant="primary"
              size="md"
              onClick={() => setStatusFilter("all")}
            >
              Show all orders
            </Button>
          }
        />
      )}

      {/* Order list */}
      {!loading && !error && filteredOrders.length > 0 && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-heading">
              Your orders
            </h2>
            <Button variant="outline" size="sm" onClick={() => reload()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>

          {filteredOrders.map((order) => {
            const origin = [order.farmName, order.cropName]
              .filter(Boolean)
              .join(" · ");

            return (
              <article
                key={order._id}
                className="rounded-2xl border border-border bg-surface p-4 sm:p-5"
              >
                <div className="flex gap-4">
                  <SmartImage
                    src={order.image}
                    alt={order.batchTitle}
                    className="size-16 shrink-0 rounded-xl sm:size-20"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="truncate font-semibold text-heading">
                          {order.batchTitle}
                        </h3>
                        {origin && (
                          <p className="mt-0.5 truncate text-sm text-muted-foreground">
                            {origin}
                          </p>
                        )}
                      </div>
                      <p className="text-lg font-bold text-heading">
                        {formatBDT(order.totalAmount)}
                      </p>
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {order.quantityKg} kg · Harvest{" "}
                      {formatDate(order.harvestDate)} · Ordered{" "}
                      {formatDate(order.createdAt)}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <Badge tone={STATUS_TONE[order.status]} dot>
                        {STATUS_LABEL[order.status]}
                      </Badge>
                      <Badge tone={PAYMENT_TONE[order.paymentStatus]}>
                        {PAYMENT_LABEL[order.paymentStatus]}
                      </Badge>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </Container>
  );
}
