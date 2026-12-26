
"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import {
  AlertTriangle,
  PackageCheck,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch, PagedBatches } from "@/types";

import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_META: Record<
  Batch["status"],
  { label: string; tone: "open" | "soon" | "closed" | "danger" }
> = {
  open: { label: "Open", tone: "open" },
  dispatched: { label: "Dispatched", tone: "soon" },
  delivered: { label: "Delivered", tone: "closed" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export default function OperatorBatchesPage() {
  const fetchBatches = useCallback(
    () => api.get<PagedBatches>("/batches/mine?status=all&limit=50"),
    []
  );

  const { data, error, loading, reload } =
    useProtectedFetch<PagedBatches>(fetchBatches, []);

  const batches = data?.batches ?? [];

  return (
    <div className="min-h-screen bg-background py-8 sm:py-10">
      <Container>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Operator Dashboard
            </p>

            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              My Batches
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              Create, manage, and track your harvest batches.
            </p>
          </div>

          <Button href="/dashboard/operator/batches/new">
            Create New Batch
          </Button>
        </div>

        {!loading && !error && batches.length > 0 && (
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <SummaryCard
              label="Total Batches"
              value={batches.length}
            />

            <SummaryCard
              label="Open Batches"
              value={batches.filter((batch) => batch.status === "open").length}
            />

            <SummaryCard
              label="Total Available"
              value={`${batches.reduce(
                (total, batch) => total + batch.availableKg,
                0
              )} kg`}
            />
          </div>
        )}

        {loading && (
          <div className="grid gap-5 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-border bg-card p-4"
              >
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="mt-4 h-5 w-2/3" />
                <Skeleton className="mt-3 h-4 w-1/2" />
                <Skeleton className="mt-5 h-10 w-full" />
              </div>
            ))}
          </div>
        )}

        {error !== null && (
          <FetchError error={error} retry={reload} />
        )}

        {!loading && !error && batches.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center">
            <h2 className="text-lg font-semibold text-foreground">
              No batches yet
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              You have not created any harvest batches. Create your first
              batch to make your products available to buyers.
            </p>

            <div className="mt-6">
              <Button href="/dashboard/operator/batches/new">
                Create Your First Batch
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && batches.length > 0 && (
          <div className="grid gap-5 md:grid-cols-2">
            {batches.map((batch) => (
              <BatchManagementCard
                key={batch._id}
                batch={batch}
                onUpdated={reload}
              />
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}

function BatchManagementCard({
  batch,
  onUpdated,
}: {
  batch: Batch;
  onUpdated: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [pendingAction, setPendingAction] = useState<
    "dispatched" | "delivered" | "cancelled" | "delete" | null
  >(null);

  const statusMeta = STATUS_META[batch.status];

  const confirmationContent = {
    dispatched: {
      title: "Mark Batch as Dispatched?",
      description:
        "Are you sure this batch has been dispatched? This will update the status of its confirmed orders.",
      confirmLabel: "Yes, Dispatch",
      confirmVariant: "primary" as const,
    },
    delivered: {
      title: "Mark Batch as Delivered?",
      description:
        "Please confirm that this batch has been successfully delivered. This will update the related order statuses.",
      confirmLabel: "Yes, Mark Delivered",
      confirmVariant: "primary" as const,
    },
    cancelled: {
      title: "Cancel This Batch?",
      description:
        "Are you sure you want to cancel this batch? Confirmed orders may be cancelled, and paid orders may require refunds.",
      confirmLabel: "Yes, Cancel Batch",
      confirmVariant: "danger" as const,
    },
    delete: {
      title: "Delete This Batch?",
      description:
        "This permanently removes the batch and its listing. Buyers will no longer be able to view or order it, and this cannot be undone. Batches with active orders cannot be deleted.",
      confirmLabel: "Yes, Delete Batch",
      confirmVariant: "danger" as const,
    },
  };

  async function confirmPendingAction() {
    // Guard against duplicate requests: ignore while a call is in flight.
    if (!pendingAction || saving) return;

    setSaving(true);
    setActionError("");

    try {
      if (pendingAction === "delete") {
        // Backend enforces the rules (owner operator, no active orders);
        // a 409/403 surfaces below as the server's own message.
        await api.delete(`/batches/${batch._id}`);
        setPendingAction(null);
        toast.success(`"${batch.title}" was deleted.`);
        onUpdated();
        return;
      }

      await api.patch(`/batches/${batch._id}/status`, {
        status: pendingAction,
      });

      setPendingAction(null);
      onUpdated();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Unable to update batch status. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <article className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="relative h-48 w-full bg-muted">
          <Image
            src={batch.image}
            alt={batch.title}
            fill
            unoptimized
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        <div className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-muted-foreground">
              {batch.cropName}
            </p>

            <Badge tone={statusMeta.tone}>
              {statusMeta.label}
            </Badge>
          </div>

          <h2 className="mt-2 text-lg font-semibold text-foreground">
            {batch.title}
          </h2>

          <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
            {batch.description}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <InfoItem
              label="Total Quantity"
              value={`${batch.totalKg} kg`}
            />

            <InfoItem
              label="Available"
              value={`${batch.availableKg} kg`}
            />

            <InfoItem
              label="Price per KG"
              value={formatBDT(batch.pricePerKg)}
            />

            <InfoItem
              label="Harvest Date"
              value={formatDate(batch.harvestDate)}
            />
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>Reserved quantity</span>

              <span>
                {Math.max(0, batch.totalKg - batch.availableKg)} /{" "}
                {batch.totalKg} kg
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${
                    batch.totalKg > 0
                      ? Math.min(
                          100,
                          Math.max(
                            0,
                            ((batch.totalKg - batch.availableKg) /
                              batch.totalKg) *
                              100
                          )
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            Location:{" "}
            <span className="font-medium text-foreground">
              {batch.district}
            </span>
          </p>

          {actionError && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
            >
              {actionError}
            </p>
          )}

          {saving && (
            <p className="mt-3 text-sm text-muted-foreground">
              {pendingAction === "delete"
                ? "Deleting batch..."
                : "Updating batch status..."}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-4">
            {batch.status === "open" && (
              <>
                <Button
                  size="sm"
                  disabled={saving}
                  onClick={() => {
                    setActionError("");
                    setPendingAction("dispatched");
                  }}
                >
                  Mark Dispatched
                </Button>

                <Button
                  size="sm"
                  variant="danger"
                  disabled={saving}
                  onClick={() => {
                    setActionError("");
                    setPendingAction("cancelled");
                  }}
                >
                  Cancel Batch
                </Button>
              </>
            )}

            {batch.status === "dispatched" && (
              <Button
                size="sm"
                disabled={saving}
                onClick={() => {
                  setActionError("");
                  setPendingAction("delivered");
                }}
              >
                Mark Delivered
              </Button>
            )}

            <div className="ml-auto flex flex-wrap gap-2">
              <Button
                href={`/batches/${batch._id}`}
                variant="outline"
                size="sm"
              >
                View Listing
              </Button>

              {batch.status === "open" && (
                <Button
                  href={`/dashboard/operator/batches/${batch._id}/edit`}
                  variant="secondary"
                  size="sm"
                >
                  Edit
                </Button>
              )}

              <Button
                href={`/dashboard/operator/batches/${batch._id}/orders`}
                variant="outline"
                size="sm"
              >
                View Orders
              </Button>

              <Button
                variant="danger"
                size="sm"
                disabled={saving}
                onClick={() => {
                  setActionError("");
                  setPendingAction("delete");
                }}
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      </article>

      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!saving) setPendingAction(null);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="batch-confirm-title"
            aria-describedby="batch-confirm-description"
            className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                  pendingAction === "cancelled" || pendingAction === "delete"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {pendingAction === "cancelled" ||
                pendingAction === "delete" ? (
                  <AlertTriangle className="h-6 w-6" />
                ) : (
                  <PackageCheck className="h-6 w-6" />
                )}
              </div>

              <div>
                <h3
                  id="batch-confirm-title"
                  className="text-lg font-semibold text-foreground"
                >
                  {confirmationContent[pendingAction].title}
                </h3>

                <p className="text-xs text-muted-foreground">
                  {batch.title}
                </p>
              </div>
            </div>

            <p
              id="batch-confirm-description"
              className="text-sm leading-6 text-muted-foreground"
            >
              {confirmationContent[pendingAction].description}
            </p>

            {(pendingAction === "cancelled" || pendingAction === "delete") && (
              <div className="mt-4 rounded-xl border border-destructive/20 bg-destructive/5 p-3">
                <p className="text-xs leading-5 text-destructive">
                  {pendingAction === "delete"
                    ? "This cannot be undone. Batches with active orders cannot be deleted."
                    : "Please review the related orders and payment statuses before confirming this action."}
                </p>
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                disabled={saving}
                onClick={() => setPendingAction(null)}
              >
                Go Back
              </Button>

              <Button
                variant={confirmationContent[pendingAction].confirmVariant}
                disabled={saving}
                onClick={confirmPendingAction}
              >
                {saving ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  confirmationContent[pendingAction].confirmLabel
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">
        {value}
      </p>
    </div>
  );
}
