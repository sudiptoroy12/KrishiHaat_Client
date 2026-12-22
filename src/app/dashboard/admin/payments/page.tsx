
"use client";

import { useCallback, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  DollarSign,
  Eye,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type {
  AdminPaymentsResponse,
  Payment,
  PaymentResult,
  RefundStatus,
} from "@/types";

import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FetchError } from "@/components/dashboard/fetch-error";

const PAGE_SIZE = 10;

const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All payment statuses" },
  { value: "VALID", label: "Successful" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const REFUND_STATUS_OPTIONS = [
  { value: "all", label: "All refund statuses" },
  { value: "none", label: "Not refunded" },
  { value: "pending", label: "Refund pending" },
  { value: "succeeded", label: "Refunded" },
  { value: "failed", label: "Refund failed" },
];

function paymentTone(status: PaymentResult) {
  if (status === "VALID") return "open";
  if (status === "FAILED") return "danger";
  return "neutral";
}

function refundTone(status: RefundStatus) {
  if (status === "succeeded") return "open";
  if (status === "pending") return "soon";
  if (status === "failed") return "danger";
  return "neutral";
}

function refundLabel(status: RefundStatus) {
  const labels: Record<RefundStatus, string> = {
    none: "Not refunded",
    pending: "Processing",
    succeeded: "Refunded",
    failed: "Failed",
  };

  return labels[status];
}

export default function AdminPaymentsPage() {
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [refundStatus, setRefundStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [confirmRefund, setConfirmRefund] = useState<Payment | null>(null);
  const [refundingId, setRefundingId] = useState<string | null>(null);

  const fetchPayments = useCallback(() => {
    return api.get<AdminPaymentsResponse>(
      `/admin/payments?status=${paymentStatus}`
    );
  }, [paymentStatus]);

  const { data, error, loading, reload } = useProtectedFetch<AdminPaymentsResponse>(
    fetchPayments,
    [fetchPayments]
  );

const payments = useMemo(() => data?.payments ?? [], [data?.payments]);

  const filteredPayments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return payments.filter((payment) => {
      const matchesSearch =
        !query ||
        payment.tranId?.toLowerCase().includes(query) ||
        payment.buyerEmail?.toLowerCase().includes(query) ||
        payment.cropName?.toLowerCase().includes(query) ||
        payment.orderId?.toLowerCase().includes(query);

      const matchesRefund =
        refundStatus === "all" || payment.refundStatus === refundStatus;

      return matchesSearch && matchesRefund;
    });
  }, [payments, search, refundStatus]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPayments.length / PAGE_SIZE)
  );

  const visiblePayments = filteredPayments.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  const successfulCount = payments.filter(
    (payment) => payment.status === "VALID"
  ).length;

  const pendingRefundCount = payments.filter(
    (payment) => payment.refundStatus === "pending"
  ).length;

  const refundedCount = payments.filter(
    (payment) => payment.refundStatus === "succeeded"
  ).length;

  function handleSearch(value: string) {
    setSearchInput(value);
    setSearch(value);
    setPage(1);
  }

  function handlePaymentStatus(value: string) {
    setPaymentStatus(value);
    setPage(1);
  }

  function handleRefundStatus(value: string) {
    setRefundStatus(value);
    setPage(1);
  }

  function resetFilters() {
    setPaymentStatus("all");
    setRefundStatus("all");
    setSearchInput("");
    setSearch("");
    setPage(1);
  }

  async function submitRefund() {
    if (!confirmRefund || refundingId) return;

    const payment = confirmRefund;

    if (
      payment.status !== "VALID" ||
      payment.orderPaymentStatus !== "refund_pending" ||
      !["none", "failed"].includes(payment.refundStatus)
    ) {
      toast.error("This payment is not eligible for a refund.");
      setConfirmRefund(null);
      return;
    }

    try {
      setRefundingId(payment._id);

      await api.post("/payment/refunds", {
        orderId: payment.orderId,
      });

      toast.success(
        "Refund request submitted. Stripe will confirm the result through its webhook."
      );

      setConfirmRefund(null);
      setSelectedPayment(null);
      await reload();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to submit refund."
      );
    } finally {
      setRefundingId(null);
    }
  }

  return (
    <Container>
      <div className="space-y-8 py-8">
        {/* Header */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-primary">
            Admin console
          </p>
          <h1 className="mt-2 text-3xl font-bold text-heading">
            Payment Management
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Monitor transactions, review payment statuses, and manage eligible
            refunds.
          </p>
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Total valid revenue"
            value={formatBDT(data?.revenue ?? 0)}
            icon={<DollarSign className="h-5 w-5" />}
            description="Successful payments, excluding completed refunds"
          />
          <SummaryCard
            label="Transactions"
            value={String(data?.total ?? 0)}
            icon={<CreditCard className="h-5 w-5" />}
            description="Matching payment records"
          />
          <SummaryCard
            label="Successful payments"
            value={String(successfulCount)}
            icon={<CheckCircle2 className="h-5 w-5" />}
            description="Successful checkout transactions"
          />
          <SummaryCard
            label="Pending refunds"
            value={String(pendingRefundCount)}
            icon={<Clock3 className="h-5 w-5" />}
            description={`${refundedCount} completed refunds`}
          />
        </div>

        {/* Filters */}
        <section className="rounded-2xl border border-border bg-surface p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-heading">Transactions</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Search and filter payment records.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => reload()}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(event) => handleSearch(event.target.value)}
                placeholder="Search transaction, buyer, crop..."
                className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-3 text-sm text-heading outline-none transition focus:border-primary"
              />
            </div>

            <select
              value={paymentStatus}
              onChange={(event) => handlePaymentStatus(event.target.value)}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-primary"
            >
              {PAYMENT_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={refundStatus}
              onChange={(event) => handleRefundStatus(event.target.value)}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none focus:border-primary"
            >
              {REFUND_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Showing {filteredPayments.length} matching transactions
            </p>
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Reset filters
            </Button>
          </div>
        </section>

        {/* Payment list */}
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-44 w-full rounded-2xl" />
            ))}
          </div>
        ) : error ? (
          <FetchError error={error} retry={reload} />
        ) : visiblePayments.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
            <CreditCard className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 font-semibold text-heading">
              No transactions found
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>
            <Button className="mt-4" variant="outline" onClick={resetFilters}>
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {visiblePayments.map((payment) => (
              <PaymentCard
                key={payment._id}
                payment={payment}
                onView={() => setSelectedPayment(payment)}
                onRefund={() => setConfirmRefund(payment)}
                refunding={refundingId === payment._id}
              />
            ))}

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Payment details modal */}
      {selectedPayment && (
        <PaymentDetailsModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
        />
      )}

      {/* Refund confirmation modal */}
      {confirmRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-heading">
                  Confirm refund request
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Submit a refund request to Stripe for this order?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmRefund(null)}
                disabled={Boolean(refundingId)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-background"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-2 rounded-xl bg-background p-4 text-sm">
              <DetailRow label="Transaction" value={confirmRefund.tranId} />
              <DetailRow label="Crop" value={confirmRefund.cropName} />
              <DetailRow
                label="Buyer"
                value={confirmRefund.buyerEmail}
              />
              <DetailRow
                label="Amount"
                value={formatBDT(confirmRefund.amount)}
              />
            </div>

            <p className="mt-4 text-xs leading-5 text-muted-foreground">
              The refund will initially be marked as processing. The verified
              Stripe webhook will update its final status.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setConfirmRefund(null)}
                disabled={Boolean(refundingId)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={submitRefund}
                disabled={Boolean(refundingId)}
              >
                {refundingId ? "Submitting..." : "Confirm refund"}
              </Button>
            </div>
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
  description,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className="rounded-xl bg-background p-2 text-primary">
          {icon}
        </span>
      </div>
      <p className="mt-4 break-words text-2xl font-bold text-heading">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function PaymentCard({
  payment,
  onView,
  onRefund,
  refunding,
}: {
  payment: Payment;
  onView: () => void;
  onRefund: () => void;
  refunding: boolean;
}) {
  const canRefund =
    payment.status === "VALID" &&
    payment.orderPaymentStatus === "refund_pending" &&
    ["none", "failed"].includes(payment.refundStatus);

  return (
    <article className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="break-all font-semibold text-heading">
              {payment.tranId}
            </h3>
            <Badge tone={paymentTone(payment.status)}>
              {payment.status}
            </Badge>
            <Badge tone={refundTone(payment.refundStatus)}>
              {refundLabel(payment.refundStatus)}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {payment.cropName} · {payment.buyerEmail}
          </p>
          <p className="text-xs text-muted-foreground">
            Created {formatDate(payment.createdAt)}
          </p>
        </div>

        <div className="flex flex-col gap-1 lg:items-end">
          <p className="text-xl font-bold text-heading">
            {formatBDT(payment.amount)}
          </p>
          <p className="text-xs text-muted-foreground">
            {payment.currency.toUpperCase()} · {payment.paymentMethod || "Unknown method"}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Buyer</p>
          <p className="mt-1 break-all text-heading">{payment.buyerEmail}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Operator</p>
          <p className="mt-1 break-all text-heading">{payment.operatorEmail}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Order payment status</p>
          <p className="mt-1 text-heading">
            {payment.orderPaymentStatus ?? "Unknown"}
          </p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Refunded amount</p>
          <p className="mt-1 text-heading">
            {formatBDT(payment.refundedAmount ?? 0)}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button variant="outline" size="sm" onClick={onView}>
          <Eye className="mr-2 h-4 w-4" />
          View details
        </Button>

        {canRefund && (
          <Button
            variant="danger"
            size="sm"
            onClick={onRefund}
            disabled={refunding}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {refunding ? "Submitting..." : "Process refund"}
          </Button>
        )}
      </div>
    </article>
  );
}

function PaymentDetailsModal({
  payment,
  onClose,
}: {
  payment: Payment;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Transaction details
            </p>
            <h2 className="mt-1 text-lg font-bold text-heading">
              {payment.tranId}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-muted-foreground hover:bg-background"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-3">
          <DetailRow label="Crop" value={payment.cropName} />
          <DetailRow label="Buyer email" value={payment.buyerEmail} />
          <DetailRow label="Operator email" value={payment.operatorEmail} />
          <DetailRow label="Amount" value={formatBDT(payment.amount)} />
          <DetailRow label="Currency" value={payment.currency.toUpperCase()} />
          <DetailRow label="Payment status" value={payment.status} />
          <DetailRow label="Refund status" value={refundLabel(payment.refundStatus)} />
          <DetailRow
            label="Order payment status"
            value={payment.orderPaymentStatus ?? "Unknown"}
          />
          <DetailRow label="Payment method" value={payment.paymentMethod || "Unknown"} />
          <DetailRow label="Order ID" value={payment.orderId} />
          <DetailRow label="Batch ID" value={payment.batchId} />
          <DetailRow label="Payment intent" value={payment.paymentIntentId || "—"} />
          <DetailRow label="Stripe refund ID" value={payment.stripeRefundId || "—"} />
          <DetailRow
            label="Refunded amount"
            value={formatBDT(payment.refundedAmount ?? 0)}
          />
          <DetailRow
            label="Refund date"
            value={payment.refundedAt ? formatDate(payment.refundedAt) : "—"}
          />
          <DetailRow label="Created" value={formatDate(payment.createdAt)} />
          <DetailRow label="Updated" value={formatDate(payment.updatedAt)} />
        </div>

        <div className="mt-6 flex justify-end">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col justify-between gap-1 border-b border-border pb-2 text-sm sm:flex-row sm:gap-4">
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span className="break-all text-heading sm:text-right">{value}</span>
    </div>
  );
}
