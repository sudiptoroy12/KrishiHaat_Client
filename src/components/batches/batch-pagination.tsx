"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface BatchPaginationProps {
  page: number;
  totalPages: number;
}

function pageList(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set<number>([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  for (const p of sorted) {
    if (out.length && p - (out[out.length - 1] as number) > 1) out.push("…");
    out.push(p);
  }
  return out;
}

/**
 * Prev / page numbers / Next — state lives in the `page` query param so
 * reload and back/forward behave exactly like the production API version.
 */
export function BatchPagination({ page, totalPages }: BatchPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  function goTo(p: number) {
    const next = new URLSearchParams(searchParams.toString());
    if (p <= 1) next.delete("page");
    else next.set("page", String(p));
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    document
      .getElementById("batches-top")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const btn =
    "inline-flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 focus:ring-offset-background disabled:pointer-events-none disabled:opacity-40";

  return (
    <nav
      aria-label="Batch results pages"
      className="mt-10 flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        onClick={() => goTo(page - 1)}
        disabled={page <= 1}
        className={cnBtn(btn, "border-border text-muted-foreground hover:border-primary hover:text-primary")}
      >
        ← Previous
      </button>

      {pageList(page, totalPages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => goTo(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={`Page ${p}`}
            className={cnBtn(
              btn,
              p === page
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:border-primary hover:text-primary"
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => goTo(page + 1)}
        disabled={page >= totalPages}
        className={cnBtn(btn, "border-border text-muted-foreground hover:border-primary hover:text-primary")}
      >
        Next →
      </button>
    </nav>
  );
}

/* Local join helper — keeps class strings readable above. */
function cnBtn(base: string, extra: string) {
  return `${base} ${extra}`;
}
