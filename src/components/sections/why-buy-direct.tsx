"use client";

import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartImage } from "@/components/ui/smart-image";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

const BENEFITS = [
  {
    title: "Farm-gate prices, honestly",
    body: "No wholesaler commission, no mandi markup. You pay the price the grower asked — and more of it stays on the farm.",
    icon: (
      <>
        <path d="M12 3v18" />
        <path d="M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 1.8 2.6 4.5 3 4.5 1.4 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3" />
      </>
    ),
  },
  {
    title: "Picked at peak ripeness",
    body: "Harvest only begins after pre-orders close, so nothing is picked early or sits in cold storage for weeks.",
    icon: (
      <>
        <path d="M12 21v-8.5" />
        <path d="M12 12.5C12 9 9.6 6.5 6.2 6c-.4 3.4 2.2 6.5 5.8 6.5Z" />
        <path d="M12.6 13.4c.2-3.4 2.4-6 5.7-6.9.5 3.4-2 6.6-5.7 6.9Z" />
      </>
    ),
  },
  {
    title: "Traceable to the farm",
    body: "Every batch shows the operator, farm name and district behind it — verified by KrishiHaat before anything is listed.",
    icon: (
      <>
        <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
  {
    title: "Stronger rural incomes",
    body: "Direct pre-orders let small cooperatives plan the season with confidence instead of selling at distress prices.",
    icon: (
      <>
        <path d="M3.5 20.5h17" />
        <path d="M6.5 20.5V13m5 7.5V8m5 12.5V5" />
      </>
    ),
  },
] as const;

/**
 * "Why Buy Directly From Farmers" — Gofar-style split row: an
 * organic-shaped photo (asymmetric leaf radii) with an offset gold frame
 * and an overlapping "middlemen removed" card on the left; the four
 * benefits as divider-separated icon-box rows with circular
 * pistachio-tinted chips on the right.
 *
 * NOTE: no animated statistics strip — this section receives no data and
 * the homepage accessors expose no totals, so every candidate number
 * would be a sample presented as a total (fabricated by implication).
 * Per the spec, it is omitted rather than faked.
 */
export function WhyBuyDirect() {
  return (
    <section className="border-y border-border bg-surface py-16 sm:py-20">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* ---------- Left: organic image composition ---------- */}
        <Reveal variant="left" className="relative">
          {/* Offset harvest-gold frame echoing the organic shape. */}
          <div
            aria-hidden
            className="absolute -top-3 -left-3 hidden h-full w-full rounded-[5rem_2rem_5rem_2rem] border-2 border-accent/60 sm:block"
          />
          <div className="relative overflow-hidden rounded-[3rem_1.25rem_3rem_1.25rem] border border-border shadow-xl sm:rounded-[5rem_2rem_5rem_2rem]">
            <SmartImage
              src="/images/wheat-handshake.jpg"
              alt="Two farmers shaking hands in a wheat field"
              fallbackEmoji="🤝"
              className="aspect-[4/3] w-full"
              sizes="(max-width: 1024px) 92vw, 46vw"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-secondary/30 via-transparent to-transparent"
            />
          </div>

          {/* Overlapping info card — real product truth, not a statistic. */}
          <div className="absolute -right-2 -bottom-4 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg sm:-right-4">
            <p className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-primary uppercase">
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-primary"
              />
              Middlemen removed
            </p>
            <p className="mt-0.5 text-sm font-semibold text-heading">
              Grower → you, directly
            </p>
          </div>
        </Reveal>

        {/* ---------- Right: heading + benefit icon-boxes ---------- */}
        <div>
          <SectionHeading
            align="left"
            eyebrow="Why buy directly"
            title="Fewer hands. Better food. Fairer pay."
            description="Traditional supply chains pass every crate through three or four intermediaries. KrishiHaat collapses that chain into one honest transaction."
            className="mb-8 md:mb-8"
          />

          <ul className="flex flex-col">
            {BENEFITS.map((benefit, i) => (
              <Reveal key={benefit.title} variant="up" delay={i * 0.08}>
                <li
                  className={cn(
                    "group flex gap-4 py-4 transition-colors duration-300",
                    i > 0 && "border-t border-border hover:border-primary/40"
                  )}
                >
                  {/* Circular pistachio-tinted icon chip. */}
                  <span
                    aria-hidden
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-primary/15 text-primary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:bg-primary/25"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-5"
                    >
                      {benefit.icon}
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-heading transition-colors duration-300 group-hover:text-primary sm:text-lg">
                      {benefit.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {benefit.body}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
