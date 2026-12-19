import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Loading skeleton for a single batch detail page. */
export default function BatchDetailLoading() {
  return (
    <Container className="py-8 sm:py-10">
      <Skeleton className="h-4 w-64" />

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        {/* Image + operator */}
        <div className="flex flex-col gap-6">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-start gap-4">
              <Skeleton className="size-12 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-5 w-56" />
                <Skeleton className="h-4 w-40" />
              </div>
            </div>
            <div className="mt-4 flex gap-2 border-t border-border pt-4">
              <Skeleton className="h-6 w-32 rounded-full" />
              <Skeleton className="h-6 w-24 rounded-full" />
            </div>
          </div>
        </div>

        {/* Facts + order panel */}
        <div className="flex flex-col gap-5">
          <div className="space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-4/5" />
            <div className="space-y-2 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="mt-3 h-2.5 w-full rounded-full" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-surface p-4">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="mt-2 h-4 w-28" />
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <Skeleton className="h-9 w-36" />
            <div className="mt-5 flex gap-2">
              <Skeleton className="size-11" />
              <Skeleton className="h-11 grow" />
              <Skeleton className="size-11" />
            </div>
            <Skeleton className="mt-4 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-4 h-12 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </Container>
  );
}
