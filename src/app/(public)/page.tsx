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
            The harvest starts
            <span className="text-primary"> before</span> it is picked.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
            KrishiHaat connects verified farmer groups with city buyers —
            reserve the crop while it is still in the field.
          </p>
        </Container>
      </section>
    </>
  );
}
