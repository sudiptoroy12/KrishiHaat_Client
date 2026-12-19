import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/motion/reveal";

export const metadata = {
  title: "About",
  description:
    "KrishiHaat connects verified farmer groups across Bangladesh with city buyers — pre-order the harvest, skip the middlemen, pay a fair farm-gate price.",
};

const TIMELINE = [
  {
    title: "A problem worth solving",
    body: "A Bangladeshi farmer often sells a mango at ৳30 that reaches a Dhaka shop at ৳90. Three intermediaries, one perishable crate, and the grower still loses out.",
  },
  {
    title: "The pre-order idea",
    body: "What if city buyers committed to the crop while it was still on the tree? Farmers would know their demand before harvest, and no one would be forced to sell at distress prices.",
  },
  {
    title: "KrishiHaat is born",
    body: "A platform where verified operators post real batches — crop, quantity, harvest date, farm-gate price — and buyers reserve kilograms in advance.",
  },
  {
    title: "Season by season",
    body: "From Rajshahi mangoes to Sundarban honey, each season adds more cooperatives, more districts and more families eating food that travelled fewer hands.",
  },
] as const;

const IMPACT = [
  { value: "8", label: "Divisions covered" },
  { value: "64", label: "Districts served" },
  { value: "3–4", label: "Middlemen removed" },
  { value: "24h", label: "Field to dispatch" },
] as const;

const VALUES = [
  {
    title: "Fairness first",
    body: "Growers set their own farm-gate price. KrishiHaat never bids them down and never hides fees from buyers.",
    icon: (
      <>
        <path d="M12 3v18" />
        <path d="M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 1.8 2.6 4.5 3 4.5 1.4 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3" />
      </>
    ),
  },
  {
    title: "Radical transparency",
    body: "Every batch shows who grew it, where, when it is harvested and how much is left. If we cannot verify it, it is not listed.",
    icon: (
      <>
        <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
  },
  {
    title: "Freshness by design",
    body: "Harvest only starts after pre-orders close, so produce is picked at peak ripeness and dispatched the same day.",
    icon: (
      <>
        <path d="M12 21v-8.5" />
        <path d="M12 12.5C12 9 9.6 6.5 6.2 6c-.4 3.4 2.2 6.5 5.8 6.5Z" />
        <path d="M12.6 13.4c.2-3.4 2.4-6 5.7-6.9.5 3.4-2 6.6-5.7 6.9Z" />
      </>
    ),
  },
] as const;

/**
 * About page: story, timeline, values, impact numbers and a closing CTA.
 * All imagery comes from /public/images (no runtime external deps).
 */
export default function AboutPage() {
  return (
    <div className="bg-background">
      {/* ---------- Hero ---------- */}
      <section className="border-b border-border bg-surface">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
              About KrishiHaat
            </p>
            <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-heading sm:text-4xl lg:text-5xl">
              Fewer hands between the field and your table.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              KrishiHaat is a farm-to-home pre-order marketplace for
              Bangladesh. Verified farmer groups post a harvest batch before
              it is picked; you reserve your kilograms; they harvest at peak
              ripeness and dispatch within a day.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button href="/batches" variant="primary" size="lg">
                Browse harvest batches <span aria-hidden>→</span>
              </Button>
              <Button href="/register" variant="outline" size="lg">
                Sell your harvest
              </Button>
            </div>
          </div>

          <Reveal variant="right" className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-border shadow-xl">
              <SmartImage
                src="/images/market-baskets.jpg"
                alt="Fresh produce in baskets at a South Asian market"
                priority
                sizes="(max-width: 1024px) 92vw, 46vw"
                fallbackEmoji="🧺"
                className="aspect-[4/3] w-full"
              />
            </div>
            <div className="absolute -bottom-4 -left-2 rounded-2xl border border-border bg-surface px-4 py-3 shadow-lg sm:-left-4">
              <p className="text-[11px] font-bold tracking-wider text-primary uppercase">
                Since day one
              </p>
              <p className="text-sm font-semibold text-heading">
                Fair price, printed on every batch
              </p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* ---------- Impact numbers ---------- */}
      <section className="border-b border-border bg-background py-10 sm:py-12">
        <Container>
          <dl className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
            {IMPACT.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 0.07}>
                <div className="rounded-2xl border border-border bg-surface px-4 py-6 shadow-sm">
                  <dt className="font-display text-3xl font-semibold text-primary sm:text-4xl">
                    {stat.value}
                  </dt>
                  <dd className="mt-1.5 text-sm text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* ---------- Story timeline ---------- */}
      <section className="bg-background py-16 sm:py-20">
        <Container>
          <SectionHeading
            align="left"
            eyebrow="Our story"
            title="How a simple observation became a marketplace"
            description="The idea did not start with technology. It started with a price list that made no sense."
          />

          <ol className="relative mt-2 grid gap-8 sm:gap-10">
            <div
              aria-hidden
              className="absolute top-2 bottom-2 left-[1.4rem] hidden w-px bg-gradient-to-b from-accent/70 via-primary/40 to-accent/70 sm:block"
            />
            {TIMELINE.map((step, i) => (
              <Reveal key={step.title} delay={i * 0.08}>
                <li className="relative flex gap-5">
                  <span
                    aria-hidden
                    className="relative z-10 hidden size-11 shrink-0 place-items-center rounded-full border border-border bg-surface text-sm font-bold text-primary shadow-sm sm:grid"
                  >
                    {i + 1}
                  </span>
                  <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:flex-1">
                    <h3 className="text-lg font-semibold text-heading">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.body}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      {/* ---------- Values ---------- */}
      <section className="border-y border-border bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeading
            eyebrow="What we stand for"
            title="Three principles behind every batch"
            description="These are not posters on an office wall — they are the rules the platform is built around."
          />

          <div className="grid gap-6 sm:grid-cols-3">
            {VALUES.map((value, i) => (
              <Reveal key={value.title} delay={i * 0.1} className="h-full">
                <div className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-background p-6 shadow-sm">
                  <span
                    aria-hidden
                    className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="size-6"
                    >
                      {value.icon}
                    </svg>
                  </span>
                  <h3 className="text-lg font-semibold text-heading">
                    {value.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {value.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- How it works (link to homepage anchor) ---------- */}
      <section className="bg-background py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <Reveal variant="left" className="relative order-2 lg:order-1">
            <div
              aria-hidden
              className="absolute -top-3 -left-3 hidden h-full w-full rounded-3xl border-2 border-accent/60 sm:block"
            />
            <div className="relative overflow-hidden rounded-3xl border border-border shadow-xl">
              <SmartImage
                src="/images/rice-field.jpg"
                alt="Golden rice field at harvest time"
                fallbackEmoji="🌾"
                className="aspect-[4/3] w-full"
                sizes="(max-width: 1024px) 92vw, 46vw"
              />
            </div>
          </Reveal>

          <div className="order-1 lg:order-2">
            <SectionHeading
              align="left"
              eyebrow="How it works"
              title="Pre-order, harvest, deliver — in that order"
              description="The sequence is deliberately reversed from conventional retail: demand first, harvest second."
            />
            <ul className="flex flex-col gap-3.5">
              {[
                "Buyers reserve kilograms from an open batch",
                "The operator confirms total demand before harvest day",
                "Crops are picked at peak ripeness — never early",
                "Packed the same day and dispatched to your door",
              ].map((line, i) => (
                <Reveal key={line} delay={i * 0.07}>
                  <li className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="mt-0.5 size-5 shrink-0 text-primary"
                      aria-hidden
                    >
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                    {line}
                  </li>
                </Reveal>
              ))}
            </ul>
            <Reveal delay={0.2} className="mt-7">
              <Button href="/#how-it-works" variant="outline">
                See the full 4-step explainer
              </Button>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Closing CTA ---------- */}
      <section className="bg-background pb-16 sm:pb-20">
        <Container>
          <Reveal variant="scale">
            <div className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-12 text-center shadow-xl sm:px-12">
              <div
                aria-hidden
                className="absolute -top-24 -right-16 size-64 rounded-full bg-accent/20 blur-3xl"
              />
              <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-4">
                <h2 className="text-2xl font-semibold tracking-tight text-secondary-foreground sm:text-3xl">
                  Join the next harvest season
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-secondary-foreground/85 sm:text-base">
                  Create a free account to reserve kilograms, or register as
                  an operator to list your farm&apos;s batch.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Button href="/register" variant="accent" size="lg">
                    Create free account
                  </Button>
                  <Button href="/batches" variant="contrast" size="lg">
                    Browse batches
                  </Button>
                </div>
                <p className="pt-1 text-xs text-secondary-foreground/70">
                  Already have an account?{" "}
                  <Link
                    href="/login"
                    className="font-semibold text-secondary-foreground underline-offset-4 hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  );
}
