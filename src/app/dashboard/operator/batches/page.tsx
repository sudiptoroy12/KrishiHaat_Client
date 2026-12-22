
"use client";

import { useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch, PagedBatches } from "@/types";
import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FetchError } from "@/components/dashboard/fetch-error";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";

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

  return (
    <Container className="flex flex-col gap-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Operator dashboard
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
            My Batches
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            View and manage your harvest listings.
          </p>
        </div>

        <Button href="/dashboard/operator/batches/new">
          + Create New Batch
        </Button>
      </div>

      {/* Summary */}
      {data && (
        <div className="grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total batches"
            value={data.total}
          />
          <SummaryCard
            label="Open batches"
            value={data.batches.filter((batch) => batch.status === "open").length}
          />
          <SummaryCard
            label="Completed batches"
            value={data.batches.filter((batch) => batch.status === "delivered").length}
          />
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 rounded-2xl" />
          ))}
        </div>
      )}

      {/* Error */}
    {error !== null && (
  <FetchError error={error} retry={reload} />
)}

      {/* Batch list */}
      {data && (
        <>
          {data.batches.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface px-6 py-16 text-center">
              <div className="text-4xl" aria-hidden>
                🌾
              </div>
              <h2 className="mt-4 text-xl font-semibold text-heading">
                No batches yet
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                You haven&apos;t listed any harvest batches. Create your first
                batch to start receiving pre-orders.
              </p>
              <Button
                href="/dashboard/operator/batches/new"
                className="mt-6"
              >
                Create Your First Batch
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.batches.map((batch) => (
                <BatchManagementCard
                  key={batch._id}
                  batch={batch}
                />
              ))}
            </div>
          )}
        </>
      )}
    </Container>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-heading">{value}</p>
    </div>
  );
}

function BatchManagementCard({ batch }: { batch: Batch }) {
  const status = STATUS_META[batch.status];
  const soldKg = batch.totalKg - batch.availableKg;
  const soldPercent = Math.round((soldKg / batch.totalKg) * 100);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <div className="relative aspect-[16/9] overflow-hidden bg-muted">
        {batch.image ? (
      <Image
  src={batch.image}
  alt={batch.title}
  fill
  unoptimized
  className="object-cover"
/>
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">
            🌾
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              {batch.cropName}
            </p>
            <h2 className="mt-1 line-clamp-2 text-lg font-semibold text-heading">
              {batch.title}
            </h2>
          </div>
          <Badge tone={status.tone} dot>
            {status.label}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Total quantity</p>
            <p className="mt-1 font-semibold text-heading">
              {batch.totalKg} kg
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Available</p>
            <p className="mt-1 font-semibold text-heading">
              {batch.availableKg} kg
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Price per kg</p>
            <p className="mt-1 font-semibold text-heading">
              {formatBDT(batch.pricePerKg)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Harvest date</p>
            <p className="mt-1 font-semibold text-heading">
              {formatDate(batch.harvestDate)}
            </p>
          </div>
        </div>

        <div>
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-muted-foreground">Reserved quantity</span>
            <span className="font-semibold text-heading">
              {soldKg} / {batch.totalKg} kg
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={soldPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${soldPercent}% reserved`}
          >
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${soldPercent}%` }}
            />
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-muted-foreground">
            {batch.district}
          </span>
          <Link
            href={`/batches/${batch._id}`}
            className="text-sm font-semibold text-primary hover:underline"
          >
            View listing →
          </Link>
          {batch.status === "open" && (
  <Link
    href={`/dashboard/operator/batches/${batch._id}/edit`}
    className="inline-flex items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
  >
    Edit Batch
  </Link>
)}
        </div>
      </div>
    </article>
  );
}
