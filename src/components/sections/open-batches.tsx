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
    <section className="bg-background py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="Fresh from the field"
          title="Open Harvest Batches"
          description="Every batch is posted by a verified operator with a real harvest date, a fixed quantity and a fair farm-gate price. Reserve your kilograms while stock lasts."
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
              <Reveal key={batch._id} delay={(i % 3) * 0.08} className="h-full">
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
