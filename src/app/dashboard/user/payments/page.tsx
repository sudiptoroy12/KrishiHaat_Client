
"use client";

import { useMemo, useState } from "react";
import {
  CreditCard,
  Search,
  ReceiptText,
  CheckCircle2,
} from "lucide-react";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import type { Payment, PaymentResult, RefundStatus } from "@/types";

interface MyPayments {
  payments: Payment[];
  total: number;
}

const PAYMENT_TONE: Record<PaymentResult, BadgeTone> = {
  VALID: "open",
  FAILED: "danger",
  CANCELLED: "neutral",
};

const REFUND_TONE: Record<RefundStatus, BadgeTone> = {
  none: "neutral",
  pending: "soon",
  succeeded: "closed",
  failed: "danger",
};

const REFUND_LABEL: Record<RefundStatus, string> = {
  none: "No refund",
  pending: "Refund processing",
  succeeded: "Refunded",
  failed: "Refund failed",
};

export default function UserPaymentsPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data, loading, error, reload } =
    useProtectedFetch<MyPayments>(
      () => api.get<MyPayments>("/payments/my"),
      []
    );

  const payments = useMemo(
    () => data?.payments ?? [],
    [data?.payments]
  );

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        payment.tranId.toLowerCase().includes(query) ||
        payment.cropName.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || payment.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const successfulPayments = payments.filter(
    (payment) => payment.status === "VALID"
  );

  const totalPaid = successfulPayments
    .filter((payment) => payment.refundStatus !== "succeeded")
    .reduce((sum, payment) => sum + payment.amount, 0);

  const refundedCount = payments.filter(
    (payment) => payment.refundStatus === "succeeded"
  ).length;

  return (
    <Container className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
          Buyer dashboard
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Payment History
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Review your transactions, payment status, and refund information.
        </p>
      </div>

      {/* Summary cards */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}

      {error ? <FetchError error={error} retry={reload} /> : null}

      {data && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard
            label="Total transactions"
            value={data.total}
            icon={<ReceiptText className="h-5 w-5" />}
          />
          <SummaryCard
            label="Total paid"
            value={formatBDT(totalPaid)}
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <SummaryCard
            label="Completed refunds"
            value={refundedCount}
            icon={<CreditCard className="h-5 w-5" />}
          />
        </div>
      )}

      {/* Search and filter */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search transaction ID or crop..."
              className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-heading outline-none focus:border-primary"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All payment statuses</option>
            <option value="VALID">Successful</option>
            <option value="FAILED">Failed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            {filteredPayments.length} transactions found
          </p>
          {(search || statusFilter !== "all") && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch("");
                setStatusFilter("all");
              }}
            >
              Clear filters
            </Button>
          )}
        </div>
      </section>

      {/* Transactions */}
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-2xl" />
          ))}
        </div>
      ) : data && filteredPayments.length === 0 ? (
        <EmptyState
          emoji="💳"
          title={payments.length === 0 ? "No payments yet" : "No matching payments"}
          description={
            payments.length === 0
              ? "Your payment transactions will appear here after you reserve a harvest batch."
              : "Try another transaction ID, crop name, or payment status."
          }
          action={
            <Button href="/batches" variant="primary" size="md">
              Browse harvest batches
            </Button>
          }
        />
      ) : (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold tracking-tight text-heading">
              Your transactions
            </h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => reload()}
            >
              Refresh
            </Button>
          </div>

          {filteredPayments.map((payment) => (
            <article
              key={payment._id}
              className="rounded-2xl border border-border bg-surface p-5"
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <h3 className="break-all font-semibold text-heading">
                    {payment.cropName}
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Transaction ID: {payment.tranId}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDate(payment.createdAt)}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xl font-bold text-heading">
                    {formatBDT(payment.amount)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {payment.currency.toUpperCase()} ·{" "}
                    {payment.paymentMethod || "Payment method unavailable"}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                <Badge tone={PAYMENT_TONE[payment.status]} dot>
                  {payment.status}
                </Badge>
                <Badge tone={REFUND_TONE[payment.refundStatus]}>
                  {REFUND_LABEL[payment.refundStatus]}
                </Badge>
              </div>

              {payment.refundStatus === "succeeded" && (
                <div className="mt-3 rounded-xl bg-background p-3 text-sm">
                  <p className="text-muted-foreground">
                    Refunded amount
                  </p>
                  <p className="mt-1 font-semibold text-heading">
                    {formatBDT(payment.refundedAmount)}
                  </p>
                  {payment.refundedAt && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Refunded on {formatDate(payment.refundedAt)}
                    </p>
                  )}
                </div>
              )}
            </article>
          ))}
        </section>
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
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="rounded-xl bg-background p-2 text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-4 text-2xl font-bold text-heading">{value}</p>
    </div>
  );
}
