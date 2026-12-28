"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { SmartImage } from "@/components/ui/smart-image";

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
 * Premium "Why Buy Direct" section with robust image container sizing
 * and rich interactive animations.
 */
export function WhyBuyDirect() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const imageY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [-30, 30]);
  const decoY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [20, -50]);
  const pathLength = useTransform(scrollYProgress, [0.2, 0.5], [0, 1]);
  const pathOpacity = useTransform(scrollYProgress, [0.2, 0.25], [0, 1]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden border-y border-border bg-surface py-20 sm:py-28 lg:py-32"
    >
      {/* ── Visual details: Botanical decorations ── */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <motion.div
          style={{ y: decoY }}
          className="absolute -top-12 -left-12 size-64 rounded-full bg-primary/5 blur-3xl"
        />
        <motion.div
          style={{ y: decoY }}
          className="absolute top-1/2 -right-20 size-80 rounded-full bg-secondary/10 blur-[100px]"
        />
      </div>

      <Container className="relative z-10 grid items-center gap-16 lg:grid-cols-2 lg:gap-24">

        {/* ── Left: Interactive farmer image composition ── */}
        <div className="relative order-2 lg:order-1">
          {/* Offset accent frame */}
          <div
            aria-hidden
            className="absolute -top-4 -left-4 hidden h-full w-full rounded-[3.5rem_1.5rem_3.5rem_1.5rem] border-2 border-accent/40 sm:block sm:rounded-[5.5rem_2.5rem_5.5rem_2.5rem]"
          />

          <motion.div
            style={{ y: imageY }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            whileHover={prefersReducedMotion ? {} : { scale: 1.02 }}
            className="relative aspect-[4/5] w-full overflow-hidden rounded-[3.5rem_1.5rem_3.5rem_1.5rem] border border-border shadow-2xl sm:rounded-[5.5rem_2.5rem_5.5rem_2.5rem]"
          >
            <SmartImage
              src="/images/wheat-handshake.jpg"
              alt="Two farmers shaking hands in a wheat field"
              fallbackEmoji="🤝"
              className="h-full w-full"
              sizes="(max-width: 1024px) 92vw, 46vw"
              priority
            />

            {/* Gradient overlay */}
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-secondary/40 via-transparent to-transparent pointer-events-none"
            />
          </motion.div>

          {/* Floating "Middlemen removed" card */}
          <motion.div
            initial={{ opacity: 0, x: 20, y: 20 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", damping: 20, stiffness: 100, delay: 0.4 }}
            className="absolute -right-3 -bottom-6 rounded-2xl border border-border bg-surface p-5 shadow-xl backdrop-blur-sm sm:-right-8"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex size-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex size-3 rounded-full bg-primary"></span>
              </span>
              <p className="text-[11px] font-bold tracking-widest text-primary uppercase">
                Middlemen removed
              </p>
            </div>
            <p className="mt-1 text-base font-bold text-heading">
              Grower → You, directly
            </p>
          </motion.div>
        </div>

        {/* ── Right: Narrative & Journey ── */}
        <div className="order-1 lg:order-2">
          <div className="mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <SectionHeading
                align="left"
                eyebrow="Direct transparency"
                title="Fewer hands. Better food. Fairer pay."
                description="Traditional supply chains pass every crate through three or four intermediaries. KrishiHaat collapses that chain into one honest transaction."
                className="mb-0"
              />
            </motion.div>
          </div>

          {/* Supply-chain journey: Animated SVG Path */}
          <div className="relative mb-16 px-4">
            <svg viewBox="0 0 400 120" className="w-full fill-none" aria-hidden="true">
              {/* Background track */}
              <path
                d="M40,60 Q200,10 360,60"
                stroke="currentColor"
                strokeWidth="2"
                className="text-border"
                strokeDasharray="4 4"
              />
              {/* Animated drawing path */}
              <motion.path
                d="M40,60 Q200,10 360,60"
                stroke="var(--color-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                style={{ pathLength, opacity: pathOpacity }}
              />

              {/* Destinations */}
              <g className="text-heading font-bold text-[10px] tracking-wider uppercase">
                <circle cx="40" cy="60" r="8" fill="var(--color-background)" stroke="currentColor" strokeWidth="2" className="text-primary" />
                <text x="40" y="85" textAnchor="middle" fill="currentColor">Farmer</text>

                <circle cx="200" cy="35" r="8" fill="var(--color-background)" stroke="currentColor" strokeWidth="2" className="text-primary" />
                <text x="200" y="20" textAnchor="middle" fill="currentColor">KrishiHaat</text>

                <circle cx="360" cy="60" r="8" fill="var(--color-background)" stroke="currentColor" strokeWidth="2" className="text-primary" />
                <text x="360" y="85" textAnchor="middle" fill="currentColor">Home</text>
              </g>
            </svg>
          </div>

          {/* Benefits list with staggered interaction */}
          <ul className="grid gap-6">
            {BENEFITS.map((benefit, i) => (
              <motion.li
                key={benefit.title}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="group relative flex gap-5 rounded-2xl border border-transparent p-4 transition-all duration-300 hover:border-primary/10 hover:bg-primary/5 focus-within:border-primary/20 focus-within:bg-primary/5"
              >
                {/* Animated numbered/icon chip */}
                <div className="relative shrink-0">
                  <motion.span
                    aria-hidden
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-surface"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-6"
                    >
                      {benefit.icon}
                    </svg>
                  </motion.span>
                  <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-accent text-[9px] font-bold text-surface shadow-sm">
                    {i + 1}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-heading group-hover:text-primary transition-colors duration-300">
                    {benefit.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground group-hover:text-foreground transition-colors duration-300">
                    {benefit.body}
                  </p>

                  {/* Decorative accent line on hover */}
                  <div className="mt-3 h-0.5 w-0 bg-primary/40 transition-all duration-500 group-hover:w-full group-focus-within:w-full" />
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
