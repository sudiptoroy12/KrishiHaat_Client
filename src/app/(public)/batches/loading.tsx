import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/** Route-level loading skeleton for /batches (shown while data streams). */
export default function BatchesLoading() {
  return (
    <div className="bg-background">
      <div className="border-b border-border bg-surface">
        <Container className="py-10 sm:py-14">
          <Skeleton className="h-3.5 w-56" />
          <Skeleton className="mt-4 h-9 w-72 sm:h-10" />
          <Skeleton className="mt-4 h-5 w-full max-w-2xl" />
        </Container>
      </div>

      <Container className="py-8 sm:py-10">
        {/* Filter bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm lg:flex-row">
          <Skeleton className="h-11 grow" />
          <Skeleton className="h-11 w-full lg:w-44" />
          <Skeleton className="h-11 w-full lg:w-44" />
          <Skeleton className="h-11 w-full lg:w-52" />
          <Skeleton className="h-11 w-24" />
        </div>

        <Skeleton className="mt-5 mb-4 h-4 w-52" />

        {/* Card grid — matches the real 9-per-page layout. */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="flex flex-col gap-3 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
