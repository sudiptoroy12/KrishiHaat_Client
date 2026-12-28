import Link from "next/link";
import type { Crop, CropCategory } from "@/types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { SmartImage } from "@/components/ui/smart-image";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * Approved local photos used ONLY when a crop record has no uploaded
 * image — a visual placeholder, never a replacement for real crop data
 * (name, category and season always come from the API record).
 */
const IMAGE_FALLBACKS: Partial<Record<CropCategory, string>> = {
  Fruit: "/images/mango.jpg",
  Vegetable: "/images/tomato.jpg",
  "Rice & Grain": "/images/rice-field.jpg",
  Fish: "/images/hilsa.jpg",
  "Honey & Dairy": "/images/honey.jpg",
  Spice: "/images/spices.jpg",
};

/**
 * Seasonal crop mosaic (Gofar-inspired editorial grid): the first tile is
 * a hero tile — full width on mobile, a 2×2 block on desktop — with the
 * rest uniform squares. Category + season overlay chips, zoom-on-hover,
 * staggered reveals. Every tile links into the same filtered batch
 * listing as before (`/batches?category=…`).
 */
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
            {crops.map((crop, i) => {
              const hero = i === 0;
              const src = crop.image.trim() || IMAGE_FALLBACKS[crop.category] || "";

              return (
                <Reveal
                  key={crop._id}
                  delay={Math.min(i * 0.06, 0.3)}
                  className="h-full"
                >
                  <Link
                    href={`/batches?category=${encodeURIComponent(crop.category)}`}
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      hero && "col-span-2 lg:col-span-2 lg:row-span-2"
                    )}
                  >
                    {/* Image: square tile normally; the hero tile fills its
                        2×2 block on desktop (min-h floor covers the
                        single-crop page where no sibling sets row height). */}
                    <div
                      className={cn(
                        "relative overflow-hidden",
                        hero
                          ? "aspect-[4/3] lg:aspect-auto lg:min-h-56 lg:flex-1"
                          : "aspect-square"
                      )}
                    >
                      <SmartImage
                        src={src}
                        alt={crop.name}
                        fallbackEmoji="🌱"
                        className="h-full w-full"
                        imgClassName="transition-transform duration-500 group-hover:scale-105"
                        sizes={
                          hero
                            ? "(max-width: 640px) 92vw, (max-width: 1024px) 33vw, 50vw"
                            : "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        }
                      />

                      {/* Brand gradient — deepens on hover. */}
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-gradient-to-t from-secondary/40 via-transparent to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                      />

                      {/* Category chip (top-left) — lifts gently on hover. */}
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-surface/90 px-2.5 py-1 text-[10px] font-bold tracking-wider text-primary uppercase shadow-sm backdrop-blur transition-transform duration-300 group-hover:-translate-y-0.5">
                        {crop.category}
                      </span>

                      {/* Season chip (bottom-left) — pistachio overlay. */}
                      <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-secondary/95 px-2.5 py-1 text-[10px] font-bold tracking-wider text-secondary-foreground uppercase shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
                        <span aria-hidden>🕐</span>
                        {crop.season}
                      </span>
                    </div>

                    <div
                      className={cn(
                        "flex flex-1 flex-col items-center justify-center gap-1 p-3.5 text-center sm:p-4",
                        hero && "sm:p-5"
                      )}
                    >
                      <h3
                        className={cn(
                          "text-sm font-semibold text-heading transition-colors duration-300 group-hover:text-primary sm:text-base",
                          hero && "text-base sm:text-xl"
                        )}
                      >
                        {crop.name}
                      </h3>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}
