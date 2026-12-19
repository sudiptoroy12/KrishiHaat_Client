"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/categories";
import { DISTRICTS } from "@/lib/districts";
import { cn } from "@/lib/utils";

const selectClasses =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium text-heading " +
  "transition-colors hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background";

/**
 * Search · category · district · sort controls whose state lives entirely
 * in the URL (Challenge 1): reload, share or go back and the results stay.
 * Mock data is filtered by the server-side-shaped getBatches() — the API
 * phase keeps this component unchanged.
 */
export function BatchFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlSearch = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? "";
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "latest";

  const [term, setTerm] = useState(urlSearch);

  const hasFilters = Boolean(urlSearch || category || district || sort !== "latest");

  /** Merge changes into the URL; any filter change resets to page 1. */
  function apply(changes: Record<string, string>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (!value || (key === "sort" && value === "latest")) next.delete(key);
      else next.set(key, value);
    }
    next.delete("page"); // changing a filter restarts pagination
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function clearAll() {
    setTerm("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <form
      role="search"
      aria-label="Filter harvest batches"
      onSubmit={(e) => {
        e.preventDefault();
        apply({ search: term.trim() });
      }}
      className="rounded-2xl border border-border bg-surface p-4 shadow-sm"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* Search */}
        <div className="relative grow">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search mango, hilsa, rice…"
            aria-label="Search batches by title or crop"
            className="h-11 w-full rounded-lg border border-border bg-surface pr-3 pl-9 text-sm text-heading placeholder:text-muted-foreground transition-colors hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background"
          />
        </div>

        {/* Category */}
        <label className="sr-only" htmlFor="filter-category">
          Category
        </label>
        <select
          id="filter-category"
          value={category}
          onChange={(e) => apply({ category: e.target.value })}
          className={cn(selectClasses, "lg:w-44")}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        {/* District */}
        <label className="sr-only" htmlFor="filter-district">
          District
        </label>
        <select
          id="filter-district"
          value={district}
          onChange={(e) => apply({ district: e.target.value })}
          className={cn(selectClasses, "lg:w-44")}
        >
          <option value="">All districts</option>
          {DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {/* Sort */}
        <label className="sr-only" htmlFor="filter-sort">
          Sort by
        </label>
        <select
          id="filter-sort"
          value={sort}
          onChange={(e) => apply({ sort: e.target.value })}
          className={cn(selectClasses, "lg:w-52")}
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <button
            type="submit"
            className="h-11 shrink-0 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Search
          </button>
          {hasFilters && (
            <button
              type="button"
              onClick={clearAll}
              className="h-11 shrink-0 rounded-lg border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-danger hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Clear
            </button>
          )}
        </div>
      </div>
    </form>
  );
}
