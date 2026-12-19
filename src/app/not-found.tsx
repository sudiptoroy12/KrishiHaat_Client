import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { NavbarFallback } from "@/components/layout/navbar-fallback";
import { Footer } from "@/components/layout/footer";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

/**
 * Farm-themed 404. Unknown routes render outside the (public) route
 * group, so this page composes the navbar + footer itself (navbar behind
 * Suspense, same as the public layout — usePathname suspends during
 * prerender of dynamic routes).
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>

      <main id="main" className="flex flex-1 items-center bg-background">
        <Container className="py-16 text-center sm:py-20">
          <NotFoundIllustration />

          <p className="mt-8 text-sm font-semibold tracking-widest text-primary uppercase">
            404 — Page not found
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            This page is out of season
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            The page you&apos;re looking for doesn&apos;t exist or has been
            moved. Meanwhile, this season&apos;s harvest is still waiting
            for you.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button href="/" variant="primary" size="lg">
              Back to home
            </Button>
            <Button href="/batches" variant="outline" size="lg">
              Browse harvest batches
            </Button>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}

/** Hand-drawn field scene with a 404 signpost — token colors only. */
function NotFoundIllustration() {
  return (
    <span
      role="img"
      aria-label="An empty field with a 404 signpost"
      className="mx-auto block w-full max-w-md"
    >
      <svg
        viewBox="0 0 320 170"
        fill="none"
        className="h-auto w-full"
        aria-hidden
      >
        {/* Sun */}
        <circle cx="264" cy="40" r="18" className="fill-accent/45" />
        <circle
          cx="264"
          cy="40"
          r="26"
          className="stroke-accent/40"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />

        {/* Distant hills */}
        <path
          d="M0 118c40-22 78-30 118-14 34 14 60 8 92-6 36-16 74-8 110 12v60H0Z"
          className="fill-primary/12"
        />

        {/* Field furrows */}
        <path
          d="M20 150c60-14 140-20 280-8M34 160c66-14 148-19 268-8"
          className="stroke-primary/35"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Wilted sprout left of the sign */}
        <path
          d="M92 146v-16"
          className="stroke-secondary"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M92 136c-1-6-5-9-11-9.5 1 6 5.5 9.8 11 9.5ZM92.5 132c3.4.3 6.4-1.6 8.3-5.3-4.8-.9-9 1.4-10.1 5.6"
          className="fill-accent/70 stroke-accent"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Signpost */}
        <path
          d="M186 148V74M238 148V74"
          className="stroke-secondary"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <rect
          x="164"
          y="44"
          width="96"
          height="42"
          rx="7"
          className="fill-surface stroke-secondary"
          strokeWidth="4"
        />
        <text
          x="212"
          y="72"
          textAnchor="middle"
          className="fill-primary font-display"
          fontSize="26"
          fontWeight="700"
        >
          404
        </text>

        {/* Small fence right */}
        <path
          d="M272 148v-22M292 148v-22M266 134h32M266 142h32"
          className="stroke-secondary/70"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
