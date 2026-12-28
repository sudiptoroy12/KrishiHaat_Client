"use client";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Crop, CropCategory } from "@/types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { EmptyState } from "@/components/ui/empty-state";
import { SmartImage } from "@/components/ui/smart-image";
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
 * Premium Seasonal crop gallery: asymmetric layout with rich
 * hover interactions (zoom, gradient reveal, arrow movement)
 * and staggered scroll-reveal animations.
 */
export function SeasonalCrops({ crops }: { crops: Crop[] }) {
  const prefersReducedMotion = useReducedMotion();

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        delay: prefersReducedMotion ? 0 : i * 0.08,
        duration: 0.5,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    }),
  };

  return (
    <section className="relative bg-background py-16 sm:py-24">
      {/* Decorative botanical background elements */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 size-80 rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute top-1/2 -right-20 size-96 rounded-full bg-secondary/10 blur-[120px]" />
      </div>

      <Container className="relative">
        <SectionHeading
          align="left"
          eyebrow="What's in season"
          title="This Season's Harvest"
          description="Explore our curated seasonal offerings. Tap to see all available batches."
        />

        {crops.length === 0 ? (
          <EmptyState
            emoji="🌾"
            title="No crops listed yet"
            description="Our seasonal data is being updated. Harvest batches remain available."
            action={
              <Link
                href="/batches"
                className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-primary"
              >
                Browse harvest batches
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {crops.map((crop, i) => {
              const isHero = i === 0;
              const src = crop.image.trim() || IMAGE_FALLBACKS[crop.category] || "";

              return (
                <motion.div
                  key={crop._id}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={cardVariants}
                  className={cn(
                    "group relative overflow-hidden rounded-3xl border border-border bg-surface shadow-sm transition-all duration-300 hover:shadow-xl hover:border-primary/30",
                    isHero ? "col-span-2 row-span-2 min-h-[400px]" : "col-span-1 min-h-[280px]"
                  )}
                >
                  <Link
                    href={`/batches?category=${encodeURIComponent(crop.category)}`}
                    className="flex h-full flex-col outline-none"
                  >
                    {/* Image container */}
                    <div className="relative h-full w-full overflow-hidden">
                      <SmartImage
                        src={src}
                        alt={crop.name}
                        className="h-full w-full"
                        imgClassName="object-cover transition-transform duration-700 group-hover:scale-110"
                        sizes={isHero ? "100vw, 50vw" : "50vw, 25vw"}
                      />
                      {/* Gradient overlay for text */}
                      <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/20 to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
                    </div>

                    {/* Content overlay */}
                    <div className="absolute inset-0 flex flex-col justify-end p-6">
                      <div className="flex gap-2 mb-3">
                        <span className="rounded-full bg-surface/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary shadow-sm backdrop-blur">
                          {crop.category}
                        </span>
                        <span className="rounded-full bg-secondary/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-secondary-foreground shadow-sm backdrop-blur">
                          {crop.season}
                        </span>
                      </div>

                      <div className="flex items-center justify-between transition-transform duration-300 group-hover:-translate-y-2">
                        <h3 className="text-xl font-semibold text-heading sm:text-2xl">
                          {crop.name}
                        </h3>
                        <span className="flex size-8 items-center justify-center rounded-full bg-surface opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          <svg className="size-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        )}
      </Container>
    </section>
  );
}