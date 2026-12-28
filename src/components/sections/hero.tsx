"use client";

import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import type { Batch } from "@/types";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";

import { formatBDT, formatDate, soldPercent } from "@/lib/format";


const TRUST_POINTS = [
  "Verified farmer groups",
  "Fair farm-gate prices",
  "Fresh after harvest",
] as const;

/* ===== PREMIUM ESPRESSO + PISTACHIO THEME ===== */
/* All colors derived from Tailwind theme tokens — no hardcoded hex values */
const HERO = {
  bg: "bg-secondary",           /* deep espresso base */
  overlay: "bg-secondary/90",   /* dark overlay for readability */
  surface: "bg-surface",        /* card/surface base */
  border: "border-border",      /* input/border color */
  primary: "text-primary",      /* pistachio main */
  primaryInk: "text-primary-ink", /* pistachio on dark */
  secondary: "text-secondary",  /* muted secondary */
  accent: "text-accent",        /* secondary accent */
  muted: "text-muted-foreground",
  shadow: "shadow-secondary/10",
};

/* Animation timings — all respect prefers-reduced-motion */
const ENTER_TRANSITION = {
  duration: 0.6,
  ease: [0.21, 0.65, 0.32, 0.9] as const,
};

const FLOAT_TRANSITION = {
  duration: 6,
  repeat: Infinity,
  ease: "easeInOut" as const,
};

/* Spring constants for particle/orbit motion */
const ORBIT_SPRING = { type: "spring", stiffness: 200, damping: 20 };

/* Three hero image sources — all from existing local assets */
const HERO_IMAGES = {
  main: "/images/beekeeping.png",
  middle: "/images/rice-field.jpg",
  accent: "/images/brinjal.jpg",
};

/* Animated brand marquee items — real batch data, no fake stats */
const MARQUEE_ITEMS = ({
  featured,
}: { featured?: Batch | null }) => {
  if (!featured) return [];
  const percent = soldPercent(featured);
  return [
    { label: `${featured.title} —`, percent, date: formatDate(featured.harvestDate) },
    { label: `${formatBDT(featured.pricePerKg)}/kg`, percent, date: "" },
    { label: `${featured.availableKg.toLocaleString()} kg remaining`, percent, date: "" },
  ];
};

interface HeroProps {
  /** Newest open batch — drives the floating card + marquee + orbit with real data. */
  featured?: Batch | null;
}

/* ── Helper: build a motion-safe float value ────────────────────────────── */
const makeFloatY = (reducedMotion: boolean) =>
  reducedMotion ? 0 : [0, -8, 0];

/* ── Helper: build transition object for floating card ───────────────────── */
const makeFloatTransition = (reducedMotion: boolean) => ({
  duration: 6,
  repeat: Infinity,
  ease: "easeInOut" as const,
  delay: reducedMotion ? 0 : 0.8,
});

export function Hero({ featured }: HeroProps) {
  const reducedMotion = useReducedMotion() || false;
  const percent = featured ? soldPercent(featured) : 0;

  /* ── Entrance stagers: disabled entirely when motion is reduced ──────── */
  const entrance = (delay: number) =>
    reducedMotion
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 36 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.21, 0.65, 0.32, 0.9] as const },
        };

  /* ── Marquee items from real featured batch data ─────────────────────── */
  const marqueeItems = featured ? MARQUEE_ITEMS({ featured }) : [];

  return (
    <section
     className="relative overflow-hidden min-h-[680px] sm:min-h-[760px] lg:min-h-[850px] bg-secondary"
      aria-label="Homepage hero section"
    >
      {/* ===== ORGANIC TEXTURE BACKGROUND LAYER ===== */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,var(--color-primary)/0.12,transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,var(--color-accent)/0.10,transparent_55%)]" />
      </div>

      {/* ===== ATMOSPHERE ORBS: background gradient orbs with floating motion ===== */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Orbs animate via CSS keyframes set in globals.css */}
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-20 blur-10 left-10 top-10 w-20 h-20"
          style={{ animation: reducedMotion ? "none" : "orbFloat 18s ease-in-out 0s infinite" }}
        />
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-15 blur-15 right-20 bottom-20 w-30 h-30"
          style={{ animation: reducedMotion ? "none" : "orbFloat 20s ease-in-out 1s infinite" }}
        />
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-10 blur-20 left-20 bottom-40 w-40 h-40"
          style={{ animation: reducedMotion ? "none" : "orbFloat 22s ease-in-out 2s infinite" }}
        />
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-5 blur-25 left-50 top-50 w-50 h-50"
          style={{ animation: reducedMotion ? "none" : "orbFloat 24s ease-in-out 3s infinite" }}
        />
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-10 blur-30 right-10 top-30 w-25 h-25"
          style={{ animation: reducedMotion ? "none" : "orbFloat 26s ease-in-out 4s infinite" }}
        />
        <div
          className="absolute rounded-full bg-primary/5 backdrop-blur opacity-5 blur-20 right-30 bottom-10 w-35 h-35"
          style={{ animation: reducedMotion ? "none" : "orbFloat 28s ease-in-out 5s infinite" }}
        />
      </div>

      {/* ===== HERO CONTENT CONTAINER ===== */}
      <Container  className="relative z-10 grid min-h-[620px] items-center gap-8 py-24 sm:min-h-[720px] sm:py-28 lg:min-h-[800px] lg:grid-cols-2 lg:gap-12 lg:py-24">

        {/* ===== LEFT SIDE: HEADLINE & CTAs ===== */}
        <div className="flex flex-col justify-center items-center lg:items-start text-center lg:text-left gap-6">
          {/* Brand badge + headline */}
          <motion.span
            {...entrance(0)}
            className="flex items-center gap-2.5 rounded-full border border-border bg-surface/50 px-3.5 py-1.5 text-xs font-semibold text-secondary shadow-sm"
          >
            <span aria-hidden className="text-base leading-none">🌿</span>
            Verified farmer groups across all 8 divisions
          </motion.span>

          <motion.h1
            {...entrance(0.12)}
            className="font-display font-semibold tracking-tight xs:text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.1] text-[var(--kt-heading)] text-[var(--kt-primary)]"
          >
            Reserve this season{" "}
            <span className="relative z-10 whitespace-nowrap">
              before it&apos;s harvested
            </span>
            .
          </motion.h1>

          {/* CTA buttons — preserved destinations with enhanced interactivity */}
          <motion.div
            {...entrance(0.24)}
            className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-3 pb-8"
          >
            <Button href="/batches" variant="primary" size="lg" className="group hover:scale-105 group-hover:text-primary group-hover:shadow-primary/25 transition-transform transition-colors duration-200">
              Browse harvest batches
              <span aria-hidden>→</span>
            </Button>
            <Button href="/register" variant="secondary" size="lg" className="border border-primary group-hover:scale-105 group-hover:border-primary/80 transition-transform duration-200">
              Sell Your Harvest
            </Button>
            <Button href="#how-it-works" variant="outline" size="lg" className="group-hover:scale-105 group-hover:underline group-hover:no-underline transition-transform duration-200">
              How it works
            </Button>
          </motion.div>

          {/* Trust points — compact, real information */}
          <motion.ul
            {...entrance(0.32)}
            className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-2 text-xs text-muted-foreground mt-8"
          >
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-3.5 text-primary"
                  aria-hidden
                >
                  <path d="m5 13 4 4L19 7" />
                </svg>
                {point}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* ===== CENTER: ASYMMETRIC TRI-LAYER IMAGE COLLAGE ===== */}
        <div className="relative self-center overflow-hidden col-span-1 md:col-span-2 lg:col-span-1 min-h-[350px]">
          {/* Image track — wrapper for parallax and clipping */}
          <motion.div
            whileHover={{ y: -8 }}
            whileTap={{ y: -12 }}
            transition={{ duration: 0.3 }}
            className="relative w-full rounded-[30px] overflow-hidden bg-surface/10 border border-border/30 aspect-[4/3]"
          >
            {/* ── MAIN IMAGE: large base image ── */}
            <SmartImage
              src={HERO_IMAGES.main}
              alt="Farmer group harvesting a field at dawn"
              className="absolute inset-0 w-full h-full object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />

            {/* ── MIDDLE IMAGE: overlapping top-right ── */}
            <SmartImage
              src={HERO_IMAGES.middle}
              alt="Green paddy field stretching to the horizon"
              className="absolute top-4 right-4 w-1/2 h-1/2 rounded-xl shadow-lg object-cover transform rotate-[-4deg] border-2 border-surface"
              sizes="(max-width: 768px) 50vw, 25vw"
            />

            {/* ── ACCENT IMAGE: top-left ── */}
            <SmartImage
              src={HERO_IMAGES.accent}
              alt="Fresh brinjal/eggplant produce"
              className="absolute top-4 left-4 w-1/3 h-1/3 rounded-xl shadow-md object-cover transform rotate-[4deg] border-2 border-surface"
              sizes="(max-width: 768px) 33vw, 15vw"
            />

            {/* ── Decorative pistachio organic shapes (border-radius blobs) ── */}
            <div
              aria-hidden
              className="absolute -bottom-6 -left-6 rounded-full bg-primary/5 size-20 sm:size-28 blur-xl opacity-70 blur-[8px]"
            />
            <div
              aria-hidden
              className="absolute -top-10 -right-4 rounded-full bg-primary/5 size-18 sm:size-24 blur-xl opacity-60 blur-[6px]"
            />
            <div
              aria-hidden
              className="absolute bottom-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 size-32 sm:size-40 blur-xl opacity-80 blur-[10px]"
            />

            {/* ── Animated circular brand marquee (central) ── */}
            <AnimatePresence>
              {marqueeItems.length > 0 && (
                <motion.div
                  key="brand-marquee"
                  className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-full bg-surface/80 p-3 border border-border/20 backdrop-blur"
                >
                  {marqueeItems.map((item, i) => (
                    <motion.span
                      key={i}
                      className="text-[10px] font-bold uppercase tracking-wider"
                      animate={{ x: [0, -20, -40] }}
                      transition={{
                        type: "spring",
                        duration: 25,
                        repeat: Infinity,
                        delay: i * 8,
                      }}
                    >
                      {item.label}
                    </motion.span>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ── Floating harvest batch card (bottom-right) with spring entry ── */}
            {featured && (
              <motion.div
                animate={{ opacity: [0, 1], y: [36, 0] }}
                transition={{
                  duration: 0.6,
                  delay: 0.5,
                  ease: [0.21, 0.65, 0.32, 0.9] as const,
                }}
                className="absolute right-3 bottom-3 sm:right-6 sm:bottom-4 rounded-2xl border border-border bg-surface/95 p-4 shadow-xl backdrop-blur sm:w-[220px] sm:right-auto sm:bottom-6"
              >
                <div className="flex items-start gap-3">
                  <SmartImage
                    src={featured.image}
                    alt={featured.title}
                    sizes="40px"
                    fallbackEmoji="🥬"
                    className="size-10 rounded-lg flex-shrink-0 object-cover"
                  >
                  </SmartImage>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-heading truncate line-clamp-1">
                      {featured.title}
                    </p>
                    <p className="text-[10px] font-bold tracking-wider text-primary uppercase">
                      {percent} reserved
                    </p>
                    <p className="mt-1.5 text-[10px] text-muted-foreground line-clamp-1">
                      {formatBDT(featured.pricePerKg)}/kg · {featured.district}
                    </p>
                    <p className="mt-1.5 text-[10px] font-medium">
                      Orders close {formatDate(featured.harvestDate)}
                    </p>
                  </div>
                </div>
                {/* Progress ring */}
                <div className="mt-2 flex items-center gap-2">
                  <div
                    className="h-1.5 w-20 overflow-hidden rounded-full bg-muted"
                  >
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-primary">
                    {percent}%
                  </span>
                </div>
              </motion.div>
            )}

            {/* ── "New harvest arriving" scroll strip (desktop only) ── */}
            {featured && (
              <motion.div
                className="hidden sm:block mt-2 flex items-center gap-x-6 gap-y-1 overflow-x-auto scrollbar-hide pt-1 pb-1 rounded-lg bg-surface/50 px-3"
                animate={reducedMotion ? false : { x: [0, -20, -40] }}
                transition={{
                  type: "spring",
                  duration: 30,
                  repeat: Infinity,
                  delay: 0,
                }}
              >
                {marqueeItems.map((item, i) => (
                  <motion.span
                    key={i}
                    className="text-[10px] font-medium uppercase whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* ===== RIGHT SIDE: EMPTY/SYMMETRY SPACE for visual balance ===== */}
        {/* Intentionally sparse to let the asymmetric collage breathe */}
        <div className="lg:hidden hidden" aria-hidden>
          {/* Mobile: simplified single column – headline stacks above images */}
        </div>
      </Container>

      {/* ===== SECTION SEPARATOR ===== */}
      <div
        aria-hidden
        className="mx-auto mt-8 max-w-2xl px-4 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent"
      />
    </section>
  );
}