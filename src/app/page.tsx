import { Container } from "@/components/ui/container";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/**
 * Landing placeholder — layout/branding only.
 * Business sections (hero, open batches, how-it-works) arrive in later phases.
 * All colors use centralized theme tokens (globals.css).
 */
export default function HomePage() {
  return (
    <>
      {/* Minimal top bar — the full navbar ships in a later phase. */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
        <Container className="flex h-14 items-center justify-between">
          <span className="text-sm font-bold tracking-tight text-heading">
            KrishiHaat
          </span>
          <ThemeToggle />
        </Container>
      </header>

      <section className="flex flex-1 items-center bg-background">
        <Container className="py-24 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Farm-to-Home Harvest Pre-Order
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-heading sm:text-5xl">
            KrishiHaat
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Pre-order this season&apos;s harvest straight from the farmer —
            mangoes, lychees, aromatic rice, honey and more. Fresh from the
            source, at a fair price, with no middlemen.
          </p>

          <p className="mt-10 rounded-lg border border-dashed border-border bg-surface px-4 py-3 text-sm text-muted-foreground">
            Scaffold ready — pages and features are added in the next
            development phases.
          </p>
        </Container>
      </section>
    </>
  );
}
