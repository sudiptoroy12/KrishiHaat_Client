"use client";

import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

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

/** Four-step "How KrishiHaat Works" explainer with a connecting rail. */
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

        <ol className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Connecting rail (desktop only). */}
          <div
            aria-hidden
            className="absolute top-7 right-[12%] left-[12%] hidden h-px bg-gradient-to-r from-accent/70 via-primary/40 to-accent/70 lg:block"
          />

          {STEPS.map((step, i) => (
            <li key={step.title} className="relative">
              <Reveal
                delay={i * 0.1}
                className="flex flex-col items-center gap-4 text-center"
              >
                <span className="relative z-10 grid size-14 place-items-center rounded-2xl border border-border bg-surface text-primary shadow-sm">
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
                  <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-accent text-[11px] font-bold text-accent-foreground">
                    {i + 1}
                  </span>
                </span>
                <h3 className="text-lg font-semibold text-heading">
                  {step.title}
                </h3>
                <p className="max-w-[17rem] text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </Reveal>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
