"use client";

import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    title: "Browse open batches",
    body: "Explore real harvests — crop, district, harvest date, price per kilogram and how much is still available.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
  },
  {
    title: "Pre-order & pay",
    body: "Choose your kilograms and check out securely. Your payment is held until the harvest is confirmed.",
    icon: (
      <>
        <rect x="2.5" y="5" width="19" height="14" rx="2" />
        <path d="M2.5 10h19M7 15h4" />
      </>
    ),
  },
  {
    title: "Farmers harvest at peak",
    body: "The operator picks the crop at full ripeness on harvest day — never early, never forced with chemicals.",
    icon: (
      <>
        <path d="M12 21v-8" />
        <path d="M12 13C12 9.5 9.6 7 6.2 6.5c-.4 3.4 2.2 6.5 5.8 6.5Z" />
        <path d="M12.6 13.9c.2-3.4 2.4-6 5.7-6.9.5 3.4-2 6.6-5.7 6.9Z" />
      </>
    ),
  },
  {
    title: "Delivered fresh to you",
    body: "Packed the same day it is picked and dispatched to your door — the shortest possible field-to-table journey.",
    icon: (
      <>
        <path d="M2.5 7h11v10h-11zM13.5 10.5h4l3 3.5v3h-7z" />
        <circle cx="7" cy="18.5" r="1.8" />
        <circle cx="17" cy="18.5" r="1.8" />
      </>
    ),
  },
] as const;

/**
 * Four-step "How KrishiHaat Works" as a Gofar-style numbered showcase:
 * giant outlined Fraunces numerals (01–04) alternating sides on desktop,
 * hairline dividers between rows, icon chips that lift on hover. Single
 * column on mobile; every reveal honors prefers-reduced-motion.
 */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-border bg-surface py-16 sm:py-20"
    >
      <Container>
        <SectionHeading
          eyebrow="How KrishiHaat works"
          title="From field to door in four steps"
          description="No wholesalers, no mandi markup — just buyers, growers and a harvest date everyone can see."
        />

        <ol className="relative">
          {STEPS.map((step, i) => {
            /* Even rows: number left / content right. Odd rows: mirrored. */
            const numberFirst = i % 2 === 0;

            return (
              <li
                key={step.title}
                className={cn(
                  "group border-t border-border py-8 transition-colors duration-300 first:border-t-0 first:pt-0",
                  "hover:border-primary/40 lg:py-12"
                )}
              >
                <div className="grid gap-5 lg:grid-cols-2 lg:items-center lg:gap-16">
                  {/* Oversized outlined numeral — decorative (the <ol> carries order). */}
                  <Reveal
                    variant={numberFirst ? "left" : "right"}
                    delay={i * 0.08}
                    className={cn(
                      "flex",
                      numberFirst ? "lg:order-1 lg:justify-end" : "lg:order-2"
                    )}
                  >
                    <span
                      aria-hidden
                      className="font-display text-[4.5rem] leading-none font-bold tracking-tight text-transparent transition-colors duration-300 group-hover:text-primary/15 sm:text-[6rem] lg:text-[8.5rem]"
                      style={{ WebkitTextStroke: "1.5px var(--primary)" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </Reveal>

                  {/* Content: icon chip, title, body — same copy as before. */}
                  <Reveal
                    variant="up"
                    delay={i * 0.08 + 0.06}
                    className={cn(
                      "flex flex-col items-start gap-3",
                      numberFirst ? "lg:order-2" : "lg:order-1"
                    )}
                  >
                    <span className="grid size-12 place-items-center rounded-2xl border border-border bg-background text-primary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:bg-primary/10">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={1.7}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="size-6"
                        aria-hidden
                      >
                        {step.icon}
                      </svg>
                    </span>
                    <h3 className="text-xl font-semibold text-heading sm:text-2xl">
                      {step.title}
                    </h3>
                    <p className="max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.body}
                    </p>
                  </Reveal>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
