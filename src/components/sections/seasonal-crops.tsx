import Link from "next/link";
import type { Crop } from "@/types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { SmartImage } from "@/components/ui/smart-image";
import { Reveal } from "@/components/motion/reveal";

/** Seasonal crop tiles — each links into the filtered batch listing. */
export function SeasonalCrops({ crops }: { crops: Crop[] }) {
  return (
    <section className="bg-background py-16 sm:py-20">
      <Container>
        <SectionHeading
          eyebrow="What's in season"
          title="This Season's Harvest"
          description="The crops currently moving through KrishiHaat — tap one to see every open batch for that category."
        />

        {crops.length === 0 ? (
          <EmptyState
            emoji="🌾"
            title="No crops listed yet"
            description="Crop master data is being set up — the harvest batches are already live on the marketplace."
            action={
              <Link
                href="/batches"
                className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Browse harvest batches
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
            {crops.map((crop, i) => (
              <Reveal key={crop._id} delay={(i % 4) * 0.07} className="h-full">
                <Link
                  href={`/batches?category=${encodeURIComponent(crop.category)}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <SmartImage
                      src={crop.image}
                      alt={crop.name}
                      fallbackEmoji="🌱"
                      className="h-full w-full"
                      imgClassName="transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-surface/90 px-2 py-0.5 text-[10px] font-bold tracking-wider text-primary uppercase backdrop-blur">
                      {crop.category}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-3.5 text-center sm:p-4">
                    <h3 className="text-sm font-semibold text-heading transition-colors group-hover:text-primary sm:text-base">
                      {crop.name}
                    </h3>
                    <p className="mt-auto pt-1 text-xs text-muted-foreground">
                      🕐 {crop.season}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
