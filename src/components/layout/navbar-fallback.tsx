import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Static stand-in shown while the real Navbar (which reads the pathname)
 * streams in on routes with dynamic params — keeps the header height so
 * there is no layout shift (cacheComponents requirement).
 */
export function NavbarFallback() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-3 md:flex" aria-hidden>
          <Skeleton className="h-4 w-14" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex items-center gap-2 md:hidden" aria-hidden>
          <Skeleton className="size-10" />
          <Skeleton className="size-10" />
        </div>
        <div className="hidden items-center gap-2 md:flex" aria-hidden>
          <Skeleton className="size-10" />
          <Skeleton className="h-9 w-20" />
          <Skeleton className="h-9 w-24" />
        </div>
      </Container>
    </header>
  );
}
