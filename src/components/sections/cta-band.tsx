import { Fragment } from "react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";

const MARQUEE_ITEMS = [
  "Pre-order fresh",
  "Fair farm-gate prices",
  "Harvest-day delivery",
] as const;

/** One copy of the marquee text — repeated twice for a seamless -50% loop. */
function MarqueeRow() {
  return (
    <div className="flex shrink-0 items-center gap-4 whitespace-nowrap pr-4 text-xs font-bold tracking-[0.18em] text-secondary-foreground uppercase sm:text-sm">
      {MARQUEE_ITEMS.map((item) => (
        <Fragment key={item}>
          <span>{item}</span>
          <span aria-hidden className="text-secondary-foreground/50">
            ·
          </span>
        </Fragment>
      ))}
    </div>
  );
}

/**
 * Closing call-to-action band (Gofar-inspired): a full-bleed pistachio
 * marquee strip above the existing CTA card, which now carries an
 * oversized ghost "2027" season numeral and a subtle CSS dot texture
 * behind its content. The marquee is pure CSS (`--animate-marquee`,
 * gated by `motion-safe:` so reduced-motion users get a static strip),
 * decorative (aria-hidden) and seamless (two copies translated -50%).
 * All CTA copy, buttons and destinations are unchanged.
 */
export function CtaBand() {
  return (
    <section className="relative overflow-hidden bg-background pb-16 sm:pb-20">
      {/* Full-bleed pistachio marquee (CSS keyframes, transform-only). */}
      <div
        aria-hidden
        className="mb-12 overflow-hidden bg-secondary py-3 sm:mb-14"
      >
        <div className="flex w-max motion-safe:animate-marquee">
          <MarqueeRow />
          <MarqueeRow />
        </div>
      </div>

      <Container>
        <Reveal variant="scale">
          <div className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-16 text-center shadow-xl sm:px-12 sm:py-20">
            {/* Gold glow accents (token colors only). */}
            <div
              aria-hidden
              className="absolute -top-24 -left-16 size-64 rounded-full bg-accent/20 blur-3xl"
            />
            <div
              aria-hidden
              className="absolute -right-20 -bottom-28 size-72 rounded-full bg-primary/25 blur-3xl"
            />

            {/* Subtle CSS dot texture (token color, static, no filters). */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  "radial-gradient(var(--secondary-foreground) 1px, transparent 1px)",
                backgroundSize: "16px 16px",
              }}
            />

            {/* Oversized ghost season numeral bleeding out of the card. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[7rem] leading-none font-bold text-secondary-foreground/10 select-none sm:text-[11rem]"
            >
              2027
            </span>

            <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
              <span className="rounded-full border border-secondary-foreground/25 px-3.5 py-1 text-xs font-bold tracking-widest text-secondary-foreground uppercase">
                Season 2027 pre-orders
              </span>
              <h2 className="text-3xl font-semibold tracking-tight text-secondary-foreground sm:text-4xl lg:text-5xl">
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
