"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Batch } from "@/types";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BatchCard } from "@/components/batches/batch-card";
import { useState } from "react";

/** "Open Harvest Batches" — newest open batches from the API as an infinite carousel. */
export function OpenBatches({ batches }: { batches: Batch[] }) {
  const reducedMotion = useReducedMotion() || false;
  const [isHovered, setIsHovered] = useState(false);

  // If no motion or not enough batches, static grid
  if (reducedMotion || batches.length < 3) {
    return (
      <section className="relative overflow-hidden bg-background py-16 sm:py-20">
        <Container className="relative">
          <SectionHeading
            align="left"
            eyebrow="Fresh from the field"
            title="Open Harvest Batches"
            description="Every batch is posted by a verified operator with a real harvest date, a fixed quantity and a fair farm-gate price. Reserve your kilograms while stock lasts."
            headerAction={
              <Link
                href="/batches"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-primary-ink transition-colors hover:text-accent"
              >
                All harvest batches →
              </Link>
            }
          />
          {batches.length === 0 ? (
            <EmptyState
              emoji="🌱"
              title="No open batches right now"
              description="Fresh harvest batches are posted every week — check back soon."
              action={
                <Button href="/batches" variant="outline">
                  Browse harvest batches
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {batches.map((batch) => (
                <BatchCard key={batch._id} batch={batch} />
              ))}
            </div>
          )}
        </Container>
      </section>
    );
  }

  // Infinite carousel logic
  const items = [...batches, ...batches, ...batches]; // Triple for infinite effect

  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-20">
      <Container className="relative">
        <SectionHeading
          align="left"
          eyebrow="Fresh from the field"
          title="Open Harvest Batches"
          description="Every batch is posted by a verified operator with a real harvest date, a fixed quantity and a fair farm-gate price. Reserve your kilograms while stock lasts."
          headerAction={
            <Link
              href="/batches"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-primary-ink transition-colors hover:text-accent"
            >
              All harvest batches →
            </Link>
          }
        />
      </Container>

      <div
        className="mt-10 overflow-hidden"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <motion.div
          className="flex gap-6"
          animate={{ x: isHovered ? 0 : ["0%", "-33.33%"] }}
          transition={{
            duration: 40,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {items.map((batch, i) => (
            <div key={`${batch._id}-${i}`} className="w-[300px] flex-shrink-0">
              <BatchCard batch={batch} />
            </div>
          ))}
        </motion.div>
      </div>

      <Container className="mt-10 flex justify-center">
        <Button href="/batches" variant="outline" size="lg">
          View all harvest batches
          <span aria-hidden>→</span>
        </Button>
      </Container>
    </section>
  );
}
