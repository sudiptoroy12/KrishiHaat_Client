"use client";

import { Fragment, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, useSpring } from "framer-motion";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

const MARQUEE_ITEMS = [
  "Pre-order fresh",
  "Fair farm-gate prices",
  "Harvest-day delivery",
] as const;

/** Botanical separator for the marquee */
function BotanicalSeparator() {
  return (
    <span aria-hidden className="mx-4 text-secondary-foreground/40 text-lg sm:text-xl">
      🌿
    </span>
  );
}

/**
 * Framer Motion Marquee — seamless and interactive.
 * Moves continuously from right to left.
 */
function PremiumMarquee() {
  const reducedMotion = useReducedMotion();

  // Triple items for guaranteed coverage and seamless loop
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="relative mb-12 overflow-hidden bg-secondary py-4 sm:mb-16">
      <motion.div
        className="flex w-max items-center whitespace-nowrap px-4"
        animate={reducedMotion ? {} : { x: [0, -100 + "%"] }}
        transition={{
          duration: 35,
          ease: "linear",
          repeat: Infinity,
        }}
        whileHover={reducedMotion ? {} : { animationPlayState: "paused" }}
      >
        {/* We render multiple sets to ensure seamless loop with percentage translation */}
        <div className="flex shrink-0 items-center">
          {items.map((item, i) => (
            <Fragment key={`m1-${i}`}>
              <span className="text-xs font-bold tracking-[0.2em] text-secondary-foreground uppercase sm:text-sm">
                {item}
              </span>
              <BotanicalSeparator />
            </Fragment>
          ))}
        </div>
        <div className="flex shrink-0 items-center">
          {items.map((item, i) => (
            <Fragment key={`m2-${i}`}>
              <span className="text-xs font-bold tracking-[0.2em] text-secondary-foreground uppercase sm:text-sm">
                {item}
              </span>
              <BotanicalSeparator />
            </Fragment>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export function CtaBand() {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  // Scroll progress for card entrance
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.2], [0.95, 1]);
  const y = useTransform(scrollYProgress, [0, 0.2], [40, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.15], [0, 1]);

  // Spring smooth values for transformed scroll
  const smoothScale = useSpring(scale, { damping: 20, stiffness: 100 });
  const smoothY = useSpring(y, { damping: 20, stiffness: 100 });
  const smoothOpacity = useSpring(opacity, { damping: 20, stiffness: 100 });

  // Sequenced animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring" as const, stiffness: 100, damping: 15 },
    },
  };

  const headingVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.8, ease: "easeOut" as const },
    },
  };

  return (
    <section className="relative overflow-hidden bg-background pb-20 sm:pb-28">
      <PremiumMarquee />

      <Container>
        <motion.div
          ref={cardRef}
          style={{
            scale: reducedMotion ? 1 : smoothScale,
            y: reducedMotion ? 0 : smoothY,
            opacity: smoothOpacity,
          }}
          whileHover={reducedMotion ? {} : { y: -5 }}
          className="group relative overflow-hidden rounded-[2.5rem] bg-secondary px-6 py-20 text-center shadow-2xl sm:px-12 sm:py-28"
        >
          {/* Animated Background Atmosphere */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            {/* Floating Orbs */}
            <motion.div
              animate={reducedMotion ? {} : {
                y: [0, -30, 0],
                x: [0, 20, 0],
              }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-24 -left-16 size-80 rounded-full bg-accent/20 blur-[100px]"
            />
            <motion.div
              animate={reducedMotion ? {} : {
                y: [0, 40, 0],
                x: [0, -30, 0],
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -right-20 -bottom-32 size-96 rounded-full bg-primary/30 blur-[110px]"
            />

            {/* Botanical Decoration 1 */}
            <motion.span
              animate={reducedMotion ? {} : { rotate: [0, 5, 0] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-10 left-10 text-4xl opacity-10"
            >
              🌿
            </motion.span>

            {/* Botanical Decoration 2 */}
            <motion.span
              animate={reducedMotion ? {} : { rotate: [0, -8, 0] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute bottom-12 right-12 text-5xl opacity-10"
            >
              🍃
            </motion.span>

            {/* Static dot texture */}
            <div
              className="absolute inset-0 opacity-[0.07]"
              style={{
                backgroundImage: "radial-gradient(var(--secondary-foreground) 1.5px, transparent 1.5px)",
                backgroundSize: "24px 24px",
              }}
            />

            {/* Animated border highlight */}
            <div className="absolute inset-0 rounded-[2.5rem] border border-secondary-foreground/10 transition-colors duration-500 group-hover:border-secondary-foreground/20" />
          </div>

          {/* Interactive Ghost season numeral */}
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 0.08, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[9rem] leading-none font-bold text-secondary-foreground select-none sm:text-[14rem]"
          >
            2027
          </motion.span>

          {/* Animated CTA Content */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="relative mx-auto flex max-w-2xl flex-col items-center gap-6"
          >
            <motion.span
              variants={itemVariants}
              className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/20 bg-secondary-foreground/5 px-4 py-1.5 text-xs font-bold tracking-[0.1em] text-secondary-foreground uppercase"
            >
              <span className="text-sm">🗓️</span> Season 2027 pre-orders
            </motion.span>

            <motion.h2
              variants={headingVariants}
              className="text-4xl font-semibold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl"
            >
              Ready to taste this <br className="hidden sm:block" />
              season&apos;s harvest?
            </motion.h2>

            <motion.p
              variants={itemVariants}
              className="max-w-xl text-base leading-relaxed text-secondary-foreground/80 sm:text-lg"
            >
              Create a free account, reserve the kilograms you want, and
              follow your batch all the way from the field to your door.
            </motion.p>

            <motion.div
              variants={containerVariants}
              className="flex flex-wrap items-center justify-center gap-4 pt-4"
            >
              <motion.div variants={itemVariants} whileHover={reducedMotion ? {} : { scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  href="/register"
                  variant="accent"
                  size="lg"
                  className="group"
                >
                  Create free account
                  <motion.span
                    aria-hidden
                    className="inline-block ml-2"
                    whileHover={{ x: 3 }}
                  >
                    →
                  </motion.span>
                </Button>
              </motion.div>

              <motion.div variants={itemVariants} whileHover={reducedMotion ? {} : { scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  href="/batches"
                  variant="contrast"
                  size="lg"
                  className="group"
                >
                  Browse batches
                  <motion.span
                    aria-hidden
                    className="inline-block ml-2 opacity-60 group-hover:opacity-100"
                    whileHover={{ x: 3 }}
                  >
                    →
                  </motion.span>
                </Button>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </Container>
    </section>
  );
}
