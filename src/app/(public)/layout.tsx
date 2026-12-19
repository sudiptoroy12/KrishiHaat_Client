import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Static stand-in shown while the real Navbar (which reads the pathname)
 * streams in on routes with dynamic params — keeps the header height so
 * there is no layout shift (cacheComponents requirement).
 */
function NavbarFallback() {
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

/**
 * Public marketing shell (route group — the folder name never appears in
 * the URL): sticky navbar + main content + responsive footer.
 * Auth backend and avatar dropdown arrive in a later phase.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Suspense: usePathname() suspends during prerender of dynamic
          routes (see Next docs — blocking-prerender-client-hook). */}
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
