import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shell-preserving loading state for public routes without their own
 * loading.tsx (/, /about, /login, /register). It sits *inside*
 * (public)/layout.tsx, so the navbar and footer stay visible while the
 * page content streams in — no full-page flash on navigation.
 */
export default function PublicLoading() {
  return (
    <div className="bg-background">
      <div className="border-b border-border bg-surface">
        <Container className="py-12">
          <Skeleton className="h-3.5 w-48" />
          <Skeleton className="mt-4 h-9 w-80 max-w-full sm:h-10" />
          <Skeleton className="mt-4 h-5 w-full max-w-2xl" />
        </Container>
      </div>

      <Container className="py-10">
        {/* Two-column hero stand-in */}
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4">
            <Skeleton className="h-7 w-56 rounded-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-4/5" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="flex gap-3 pt-2">
              <Skeleton className="h-12 w-48 rounded-lg" />
              <Skeleton className="h-12 w-36 rounded-lg" />
            </div>
          </div>
          <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
        </div>

        {/* Card grid stand-in */}
        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-border bg-surface"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-none" />
              <div className="flex flex-col gap-3 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-40" />
                <Skeleton className="mt-2 h-1.5 w-full rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}
