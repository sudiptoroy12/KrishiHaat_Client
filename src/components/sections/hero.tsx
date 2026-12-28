"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import type { Batch } from "@/types";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { Reveal } from "@/components/motion/reveal";
import { Parallax } from "@/components/motion/parallax";
import { formatBDT, formatDate, soldPercent } from "@/lib/format";

const TRUST_POINTS = [
  "Verified farmer groups",
  "Fair farm-gate prices",
  "Fresh after harvest",
] as const;

interface HeroProps {
  /** Newest open batch — drives the floating cards with real data. */
  featured?: Batch | null;
}

/**
 * Homepage hero (Gofar-inspired): oversized editorial headline with a
 * pistachio highlight word + gold brush underline, three CTAs, and a
 * layered image composition — main photo with scroll-linked parallax,
 * an offset secondary photo, a rotating "farm-to-home" badge, and the
 * floating live-batch cards. Everything animates in on load (staggered)
 * and honors prefers-reduced-motion. The floating cards render the live
 * `featured` batch (title, price, stock); they hide when there is no
 * open batch to show.
 */
export function Hero({ featured }: HeroProps) {
  const reducedMotion = useReducedMotion();
  const percent = featured ? soldPercent(featured) : 0;

  /* Staggered entrance — disabled entirely when motion is reduced. */
  const enter = (delay: number) =>
    reducedMotion
      ? { initial: false as const }
      : {
          initial: { opacity: 0, y: 26 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.21, 0.65, 0.32, 0.9] as const },
        };

  return (
    <section className="relative overflow-hidden bg-background pt-14 pb-20 sm:pt-20 lg:pb-28">
      {/* Token-tinted glow shapes — depth without hardcoding colors. */}
      <div
        aria-hidden
        className="absolute -top-32 -right-32 size-[28rem] rounded-full bg-accent/10 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -bottom-40 -left-24 size-[34rem] rounded-full bg-primary/10 blur-3xl"
      />

      <Container className="relative grid items-center gap-14 lg:grid-cols-2 lg:gap-10">
        {/* ---------- Copy ---------- */}
        <div className="flex flex-col items-start gap-6">
          <motion.span
            {...enter(0)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-muted-foreground shadow-sm"
          >
            <span aria-hidden className="text-base leading-none">🌿</span>
            Verified farmer groups across all 8 divisions
          </motion.span>

          <motion.h1
            {...enter(0.08)}
            className="text-4xl leading-[1.08] font-semibold tracking-tight text-heading sm:text-5xl lg:text-6xl"
          >
            Reserve this season&apos;s{" "}
            <span className="text-primary-ink">harvest</span>{" "}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10">before it&apos;s picked</span>
              <svg
                aria-hidden
                viewBox="0 0 300 14"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-3 w-full text-accent"
              >
                <path
                  d="M2 10C60 4 140 3 298 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            {...enter(0.16)}
            className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            KrishiHaat lets city buyers pre-order crops straight from
            cooperatives and agro-entrepreneurs — the farmer harvests at peak
            ripeness, you pay a fair farm-gate price, and nobody in between
            takes a cut.
          </motion.p>

          <motion.div {...enter(0.24)} className="flex flex-wrap items-center gap-3">
            <Button href="/batches" variant="primary" size="lg">
              Browse harvest batches
              <span aria-hidden>→</span>
            </Button>
            <Button href="/register" variant="secondary" size="lg">
              Sell Your Harvest
            </Button>
            <Button href="#how-it-works" variant="outline" size="lg">
              How it works
            </Button>
          </motion.div>

          <motion.ul
            {...enter(0.32)}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm text-muted-foreground"
          >
            {TRUST_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.4}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-4 text-primary"
                  aria-hidden
                >
                  <path d="m5 13 4 4L19 7" />
                </svg>
                {point}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* ---------- Visual (parallax + layered composition) ---------- */}
        <Parallax
          distance={36}
          className="relative mx-auto w-full max-w-xl lg:max-w-none"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.21, 0.65, 0.32, 0.9] }}
            className="relative"
          >
            {/* Main photo */}
            <div className="relative overflow-hidden rounded-3xl border border-border shadow-2xl shadow-secondary/10">
              <SmartImage
                src="/images/harvest-workers.jpg"
                alt="Farmer group harvesting a field at dawn"
                priority
                sizes="(max-width: 1024px) 92vw, 46vw"
                fallbackEmoji="🌾"
                className="aspect-[4/3] w-full lg:aspect-[4/4.4]"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-secondary/45 via-transparent to-transparent"
              />
            </div>

            {/* Offset secondary photo — layered depth (desktop only). */}
            <div className="absolute -bottom-10 -left-6 hidden w-40 overflow-hidden rounded-2xl border-4 border-background shadow-xl lg:block">
              <SmartImage
                src="/images/rice-field.jpg"
                alt="Green paddy field"
                sizes="160px"
                fallbackEmoji="🌾"
                className="aspect-[4/3] w-full"
              />
            </div>

            {/* Rotating "farm-to-home" badge (SVG textPath; no extra lib). */}
            <div className="absolute -top-9 -right-7 hidden size-28 sm:block">
              <motion.svg
                aria-hidden
                viewBox="0 0 100 100"
                className="size-full"
                animate={reducedMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
              >
                <defs>
                  <path
                    id="hero-badge-ring"
                    d="M50 50 m-36 0 a36 36 0 1 1 72 0 a36 36 0 1 1 -72 0"
                    fill="none"
                  />
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="47"
                  className="fill-surface stroke-border"
                  strokeWidth="1.5"
                />
                <text
                  className="fill-primary-ink text-[7.5px] font-bold tracking-[0.18em] uppercase"
                  letterSpacing="1.4"
                >
                  <textPath href="#hero-badge-ring" startOffset="0">
                    Fresh · Farm-to-home · Pre-order ·
                  </textPath>
                </text>
              </motion.svg>
              <span
                aria-hidden
                className="absolute inset-0 flex items-center justify-center text-xl"
              >
                🌿
              </span>
            </div>

            {/* Floating card 1 — the newest open batch, linked to its detail page. */}
            {featured && (
              <motion.div
                animate={reducedMotion ? undefined : { y: [0, -10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-5 -left-3 hidden sm:block"
              >
                <Link
                  href={`/batches/${featured._id}`}
                  className="flex w-60 items-center gap-3 rounded-2xl border border-border bg-surface/95 p-3 shadow-xl backdrop-blur transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <SmartImage
                    src={featured.image}
                    alt={featured.title}
                    sizes="56px"
                    fallbackEmoji="🥭"
                    className="size-14 shrink-0 rounded-xl"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-heading">
                      {featured.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {formatBDT(featured.pricePerKg)}/kg · {featured.district}
                    </span>
                    <span className="block text-[11px] font-semibold text-primary">
                      Orders close {formatDate(featured.harvestDate)}
                    </span>
                  </span>
                </Link>
              </motion.div>
            )}

            {/* Floating card 2 — live stock snapshot of the same batch. */}
            {featured && (
              <motion.div
                animate={reducedMotion ? undefined : { y: [0, 8, 0] }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8,
                }}
                className="absolute -right-3 bottom-6 hidden rounded-2xl border border-border bg-surface/95 p-4 shadow-xl backdrop-blur sm:block"
              >
                <p className="text-[11px] font-bold tracking-wider text-primary uppercase">
                  Still available
                </p>
                <p className="text-2xl font-bold text-heading">
                  {featured.availableKg.toLocaleString("en-US")} kg
                </p>
                <div className="mt-2 h-1.5 w-32 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-muted-foreground">
                  {percent}% of the batch already reserved
                </p>
              </motion.div>
            )}
          </motion.div>
        </Parallax>
      </Container>

      {/* Thin harvest-gold rule anchoring the section. */}
      <Reveal variant="fade" className="mx-auto mt-16 max-w-5xl px-4">
        <div
          aria-hidden
          className="h-px w-full bg-gradient-to-r from-transparent via-accent/60 to-transparent"
        />
      </Reveal>
    </section>
  );
}
