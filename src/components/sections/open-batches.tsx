import Link from "next/link";
import type { Batch } from "@/types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Reveal } from "@/components/motion/reveal";
import { BatchCard } from "@/components/batches/batch-card";

/** "Open Harvest Batches" — newest open batches from the API. */
export function OpenBatches({ batches }: { batches: Batch[] }) {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-20">
      {/* Oversized ghost "HARVEST" watermark (Gofar-style decorative type).
          Token color at low opacity, purely decorative, aria-hidden. */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[24vw] leading-none font-bold tracking-tight whitespace-nowrap text-primary/10 select-none lg:text-[18rem]"
      >
        HARVEST
      </span>

      <Container className="relative">
        <SectionHeading
          align="left"
          eyebrow="Fresh from the field"
          title="Open Harvest Batches"
          description="Every batch is posted by a verified operator with a real harvest date, a fixed quantity and a fair farm-gate price. Reserve your kilograms while stock lasts."
          headerAction={
            <Link
              href="/batches"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-primary-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              All harvest batches
              <span
                aria-hidden
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          }
        />

        {batches.length === 0 ? (
          <EmptyState
            emoji="🌱"
            title="No open batches right now"
            description="Fresh harvest batches are posted every week — check back soon, or browse everything on the marketplace."
            action={
              <Button href="/batches" variant="outline">
                Browse harvest batches
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {batches.map((batch, i) => (
              <Reveal
                key={batch._id}
                delay={Math.min(i * 0.07, 0.35)}
                className="h-full"
              >
                <BatchCard batch={batch} />
              </Reveal>
            ))}
          </div>
        )}

        <Reveal
          variant="fade"
          className="mt-10 flex justify-center"
          delay={0.1}
        >
          <Button href="/batches" variant="outline" size="lg">
            View all harvest batches
            <span aria-hidden>→</span>
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
