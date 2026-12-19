import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

/** Closing call-to-action band on the homepage. */
export function CtaBand() {
  return (
    <section className="bg-background py-16 sm:py-20">
      <Container>
        <Reveal variant="scale">
          <div className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-14 text-center shadow-xl sm:px-12">
            {/* Gold glow accents (token colors only). */}
            <div
              aria-hidden
              className="absolute -top-24 -left-16 size-64 rounded-full bg-accent/20 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -right-20 -bottom-28 size-72 rounded-full bg-primary/25 blur-3xl"
            />

            <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
              <span className="rounded-full border border-secondary-foreground/25 px-3.5 py-1 text-xs font-bold tracking-widest text-secondary-foreground uppercase">
                Season 2027 pre-orders
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-secondary-foreground sm:text-4xl">
                Ready to taste this season&apos;s harvest?
              </h2>
              <p className="max-w-lg text-sm leading-relaxed text-secondary-foreground/85 sm:text-base">
                Create a free account, reserve the kilograms you want, and
                follow your batch all the way from the field to your door.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Button href="/register" variant="accent" size="lg">
                  Create free account
                </Button>
                <Button href="/batches" variant="contrast" size="lg">
                  Browse batches
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
