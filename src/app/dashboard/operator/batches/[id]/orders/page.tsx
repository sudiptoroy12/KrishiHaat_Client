
"use client";

import { useCallback } from "react";
import { useParams } from "next/navigation";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch } from "@/types";

import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";

interface BatchOrder {
  _id: string;
  tranId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

interface BatchOrdersResponse {
  batch: Batch;
  orders: BatchOrder[];
  summary: {
    totalOrders: number;
    kgSold: number;
    kgLeft: number;
    revenue: number;
  };
}

function getOrderTone(status: string) {
  switch (status) {
    case "confirmed":
      return "info" as const;
    case "dispatched":
      return "soon" as const;
    case "delivered":
      return "open" as const;
    case "cancelled":
      return "danger" as const;
    default:
      return "neutral" as const;
  }
}

function getPaymentTone(status: string) {
  switch (status) {
    case "paid":
      return "open" as const;
    case "pending":
      return "soon" as const;
    case "failed":
      return "danger" as const;
    case "refund_pending":
      return "info" as const;
    case "refunded":
      return "neutral" as const;
    default:
      return "neutral" as const;
  }
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
      {description && (
        <p className="mt-1 text-xs text-muted-foreground">{description}</p>
      )}
    </div>
  );
}

export default function BatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = params.id;

  const fetchOrders = useCallback(
    () => api.get<BatchOrdersResponse>(`/batches/${batchId}/orders`),
    [batchId],
  );

  const { data, error, loading, reload } =
    useProtectedFetch<BatchOrdersResponse>(fetchOrders, [batchId]);

  if (loading) {
    return (
      <Container className="py-10">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-64 rounded bg-muted" />
          <div className="h-5 w-80 rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-28 rounded-xl bg-muted" />
            ))}
          </div>
          <div className="h-64 rounded-xl bg-muted" />
        </div>
      </Container>
    );
  }

  if (error !== null) {
    return (
      <Container className="py-10">
        <FetchError error={error} retry={reload} />
      </Container>
    );
  }

  if (!data) {
    return (
      <Container className="py-10">
        <p className="text-muted-foreground">Batch information not found.</p>
        <Button href="/dashboard/operator/batches" className="mt-5">
          Back to My Batches
        </Button>
      </Container>
    );
  }

  const { batch, orders, summary } = data;

  return (
    <Container className="py-10">
      <div className="mb-8">
        <Button
          href="/dashboard/operator/batches"
          variant="ghost"
          size="sm"
          className="mb-4"
        >
          ← Back to My Batches
        </Button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Batch Orders
            </p>
            <h1 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
              {batch.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {batch.cropName} · {batch.district} · Harvest{" "}
              {formatDate(batch.harvestDate)}
            </p>
          </div>

          <Badge tone={getOrderTone(batch.status)}>
            {batch.status}
          </Badge>
        </div>
      </div>

      {/* Batch summary */}
      <section className="mb-10">
        <h2 className="mb-4 text-lg font-semibold text-foreground">
          Order Summary
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            label="Total Orders"
            value={String(summary.totalOrders)}
            description="All orders for this batch"
          />

          <SummaryCard
            label="Quantity Sold"
            value={`${summary.kgSold} kg`}
            description="Total quantity committed"
          />

          <SummaryCard
            label="Remaining Quantity"
            value={`${summary.kgLeft} kg`}
            description="Available batch quantity"
          />

          <SummaryCard
            label="Revenue"
            value={formatBDT(summary.revenue)}
            description="From active orders"
          />
        </div>
      </section>

      {/* Orders list */}
      <section>
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Customer Orders
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              View buyer details and order information.
            </p>
          </div>

          <span className="text-sm text-muted-foreground">
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-border bg-card px-5 py-14 text-center">
            <h3 className="text-lg font-semibold text-foreground">
              No orders yet
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Customer orders for this batch will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order._id}
                className="rounded-xl border border-border bg-card p-5"
              >
                <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-start">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Order reference
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {order.tranId || order._id}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Placed {formatDate(order.createdAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge tone={getOrderTone(order.status)}>
                      {order.status}
                    </Badge>
                    <Badge tone={getPaymentTone(order.paymentStatus)}>
                      Payment: {order.paymentStatus.replaceAll("_", " ")}
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-5 pt-4 md:grid-cols-2">
                  {/* Buyer information */}
                  <div>
                    <h3 className="mb-3 text-sm font-semibold text-foreground">
                      Buyer Information
                    </h3>

                    <div className="space-y-2 text-sm">
                      <p className="text-foreground">
                        <span className="text-muted-foreground">Name: </span>
                        {order.buyerName || "Not provided"}
                      </p>

                      <p className="break-all text-foreground">
                        <span className="text-muted-foreground">Email: </span>
                        {order.buyerEmail}
                      </p>

                      <p className="text-foreground">
                        <span className="text-muted-foreground">Phone: </span>
                        {order.buyerPhone || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {/* Delivery information */}
                  <div>
                    <h3 className="mb-3 text-sm font-semibold text-foreground">
                      Delivery Information
                    </h3>

                    <div className="space-y-2 text-sm">
                      <p className="text-foreground">
                        <span className="text-muted-foreground">
                          District:{" "}
                        </span>
                        {order.deliveryDistrict || "Not provided"}
                      </p>

                      <p className="text-foreground">
                        <span className="text-muted-foreground">
                          Address:{" "}
                        </span>
                        {order.deliveryAddress || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Order amount */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-muted/50 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Ordered Quantity
                    </p>
                    <p className="mt-1 font-semibold text-foreground">
                      {order.quantityKg} kg
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">
                      Total Amount
                    </p>
                    <p className="mt-1 text-lg font-bold text-foreground">
                      {formatBDT(order.totalAmount)}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </Container>
  );
}
