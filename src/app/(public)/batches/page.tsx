import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BatchCard } from "@/components/batches/batch-card";
import { BatchFilters } from "@/components/batches/batch-filters";
import { BatchPagination } from "@/components/batches/batch-pagination";
import { Reveal } from "@/components/motion/reveal";
import { getBatches } from "@/lib/data/batches";

export const metadata = {
  title: "Harvest Batches",
  description:
    "Browse open pre-order harvest batches from verified farmer groups across Bangladesh — search, filter by category and district, sort by price or harvest date.",
};

function str(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

/**
 * Harvest batches listing (Challenge 1 UI): search · category · district ·
 * sort · page all live in the URL, so reload/back/share keep the results.
 * Results come from GET /api/batches via the getBatches() accessor.
 */
export default async function BatchesPage({
  searchParams,
}: PageProps<"/batches">) {
  const sp = await searchParams;

  const result = await getBatches({
    search: str(sp.search),
    category: str(sp.category),
    district: str(sp.district),
    sort: str(sp.sort) || "latest",
    page: Number(str(sp.page)) || 1,
    pageSize: 9,
  });

  return (
    <div className="bg-background">
      {/* Page header */}
      <div className="border-b border-border bg-surface">
        <Container className="py-10 sm:py-14">
          <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
            Pre-order now · Harvest next
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
            Harvest Batches
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Every batch shows its crop, district, harvest date, price per
            kilogram and how much is still available. Reserve your kilograms
            before orders close.
          </p>
        </Container>
      </div>

      <Container id="batches-top" className="scroll-mt-20 py-8 sm:py-10">
        <BatchFilters />

        <p
          aria-live="polite"
          className="mt-5 mb-4 text-sm text-muted-foreground"
        >
          {result.total === 0
            ? "No batches match your filters"
            : `Showing ${result.batches.length} of ${result.total} ${
                result.total === 1 ? "batch" : "batches"
              }`}
        </p>

        {result.batches.length === 0 ? (
          <EmptyState
            emoji="🔍"
            title="No harvest batches found"
            description="Nothing matches this combination of search, category and district yet. Try widening your filters — new batches are posted every week."
            action={
              <Button href="/batches" variant="outline">
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {result.batches.map((batch, i) => (
                <Reveal key={batch._id} delay={(i % 3) * 0.06} className="h-full">
                  <BatchCard batch={batch} />
                </Reveal>
              ))}
            </div>

            <BatchPagination page={result.page} totalPages={result.totalPages} />
          </>
        )}
      </Container>
    </div>
  );
}
