
"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Package, ChevronLeft, ChevronRight } from "lucide-react";

import { api } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Batch, PagedBatches } from "@/types";

import { useProtectedFetch } from "@/components/dashboard/use-protected-fetch";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FetchError } from "@/components/dashboard/fetch-error";

import { CATEGORIES } from "@/lib/categories";
import { DISTRICTS } from "@/lib/districts";

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const SORT_OPTIONS = [
  { value: "latest", label: "Newest first" },
  { value: "harvest-asc", label: "Harvest date (soonest)" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

const STATUS_META: Record<
  Batch["status"],
  {
    label: string;
    tone: "open" | "soon" | "closed" | "danger";
  }
> = {
  open: { label: "Open", tone: "open" },
  dispatched: { label: "Dispatched", tone: "soon" },
  delivered: { label: "Delivered", tone: "closed" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

export default function AdminBatchesPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [district, setDistrict] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("latest");
  const [page, setPage] = useState(1);

  const fetchBatches = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
      sort,
      status,
    });

    if (search) params.set("search", search);
    if (category !== "all") params.set("category", category);
    if (district !== "all") params.set("district", district);

    return api.get<PagedBatches>(
      `/admin/batches?${params.toString()}`
    );
  }, [page, search, category, district, status, sort]);

  const { data, error, loading, reload } =
    useProtectedFetch<PagedBatches>(fetchBatches, [
      page,
      search,
      category,
      district,
      status,
      sort,
    ]);

  const batches = useMemo(
    () => data?.batches ?? [],
    [data?.batches]
  );

  const visibleStats = useMemo(
    () => ({
      open: batches.filter((b) => b.status === "open").length,
      dispatched: batches.filter((b) => b.status === "dispatched").length,
      delivered: batches.filter((b) => b.status === "delivered").length,
      cancelled: batches.filter((b) => b.status === "cancelled").length,
    }),
    [batches]
  );

  function applySearch() {
    setPage(1);
    setSearch(searchInput.trim());
  }

  function resetFilters() {
    setSearchInput("");
    setSearch("");
    setCategory("all");
    setDistrict("all");
    setStatus("all");
    setSort("latest");
    setPage(1);
  }

  function updateFilter(
    setter: (value: string) => void,
    value: string
  ) {
    setter(value);
    setPage(1);
  }

  return (
    <Container className="flex flex-col gap-8">
      {/* Header */}
      <div>
        <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          Admin console
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-heading">
          Batch oversight
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Monitor harvest batches, operators, availability and listing status
          across the platform.
        </p>
      </div>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard
          label="Matching batches"
          value={data?.total ?? "—"}
          loading={loading && !data}
        />
        <SummaryCard
          label="Open (visible)"
          value={visibleStats.open}
          loading={loading && !data}
        />
        <SummaryCard
          label="Dispatched (visible)"
          value={visibleStats.dispatched}
          loading={loading && !data}
        />
        <SummaryCard
          label="Delivered (visible)"
          value={visibleStats.delivered}
          loading={loading && !data}
        />
        <SummaryCard
          label="Cancelled (visible)"
          value={visibleStats.cancelled}
          loading={loading && !data}
        />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-border bg-surface p-5">
        <div className="mb-4 flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-semibold text-heading">
            Search and filters
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="flex gap-2 sm:col-span-2 lg:col-span-3">
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applySearch();
              }}
              placeholder="Search by batch title or crop name..."
              className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-heading outline-none transition focus:border-primary"
            />
            <Button onClick={applySearch}>
              Search
            </Button>
          </div>

          <select
            value={category}
            onChange={(e) =>
              updateFilter(setCategory, e.target.value)
            }
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={district}
            onChange={(e) =>
              updateFilter(setDistrict, e.target.value)
            }
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
          >
            <option value="all">All districts</option>
            {DISTRICTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) =>
              updateFilter(setStatus, e.target.value)
            }
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
          >
            {STATUS_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) =>
              updateFilter(setSort, e.target.value)
            }
            className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-heading outline-none focus:border-primary"
          >
            {SORT_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <div className="flex items-center">
            <Button
              variant="outline"
              size="md"
              onClick={resetFilters}
              className="w-full"
            >
              Reset filters
            </Button>
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-heading">
            All batches
          </h2>
          <p className="text-sm text-muted-foreground">
            {data
              ? `${data.total} matching batches`
              : "Loading batches..."}
          </p>
        </div>

        {loading && !data && (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-2xl" />
            ))}
          </div>
        )}

      {error ? (
  <FetchError error={error} retry={reload} />
) : null}

        {!loading && !error && data && batches.length === 0 && (
          <div className="rounded-2xl border border-border bg-surface px-5 py-14 text-center">
            <Package className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-3 font-semibold text-heading">
              No batches found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={resetFilters}
            >
              Clear filters
            </Button>
          </div>
        )}

        {batches.length > 0 && (
          <div className="flex flex-col gap-4">
            {batches.map((batch) => (
              <AdminBatchCard key={batch._id} batch={batch} />
            ))}
          </div>
        )}
      </section>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
          <p className="text-sm text-muted-foreground">
            Page {data.page} of {data.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </Container>
  );
}

function SummaryCard({
  label,
  value,
  loading,
}: {
  label: string;
  value: string | number;
  loading: boolean;
}) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <p className="text-sm text-muted-foreground">{label}</p>
      {loading ? (
        <Skeleton className="mt-2 h-8 w-16" />
      ) : (
        <p className="mt-2 text-2xl font-semibold text-heading">
          {value}
        </p>
      )}
    </div>
  );
}

function AdminBatchCard({ batch }: { batch: Batch }) {
  const status = STATUS_META[batch.status];

  return (
    <article className="rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-col gap-4">
        {/* Batch heading */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-primary">
                {batch.cropName} · {batch.category}
              </span>
              <Badge tone={status.tone} dot>
                {status.label}
              </Badge>
            </div>

            <h3 className="mt-2 text-lg font-semibold text-heading">
              {batch.title}
            </h3>

            <p className="mt-1 text-sm text-muted-foreground">
              {batch.district} · Harvest: {formatDate(batch.harvestDate)}
            </p>
          </div>

          <div className="shrink-0">
            <p className="text-lg font-semibold text-heading">
              {formatBDT(batch.pricePerKg)}
              <span className="text-xs font-normal text-muted-foreground">
                {" "}/ kg
              </span>
            </p>
            <p className="text-xs text-muted-foreground">
              Delivery: {formatBDT(batch.deliveryCharge)}
            </p>
          </div>
        </div>

        {/* Quantity */}
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-background p-4 sm:grid-cols-3">
          <InfoItem label="Total quantity" value={`${batch.totalKg} kg`} />
          <InfoItem
            label="Available"
            value={`${batch.availableKg} kg`}
          />
          <InfoItem
            label="Sold"
            value={`${batch.totalKg - batch.availableKg} kg`}
          />
        </div>

        {/* Operator details */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Operator</p>
            <p className="mt-1 font-medium text-heading">
              {batch.operatorName || "—"}
            </p>
            <p className="break-all text-sm text-muted-foreground">
              {batch.operatorEmail}
            </p>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Farm</p>
            <p className="mt-1 font-medium text-heading">
              {batch.farmName || "—"}
            </p>
            <p className="text-sm text-muted-foreground">
              Minimum order: {batch.minOrderKg} kg
            </p>
          </div>
        </div>

        {batch.description && (
          <p className="border-t border-border pt-3 text-sm leading-relaxed text-muted-foreground">
            {batch.description}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <p className="text-xs text-muted-foreground">
            Created: {formatDate(batch.createdAt)}
          </p>

          <Link
            href={`/batches/${batch._id}`}
            className="text-sm font-semibold text-primary transition hover:underline"
          >
            View public listing →
          </Link>
        </div>
      </div>
    </article>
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
      <p className="mt-1 font-semibold text-heading">{value}</p>
    </div>
  );
}
