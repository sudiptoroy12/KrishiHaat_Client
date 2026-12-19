import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { BatchCard } from "@/components/batches/batch-card";
import { OrderPanel } from "@/components/batches/order-panel";
import { Reveal } from "@/components/motion/reveal";
import { getAllBatchIds, getBatchById, getBatches } from "@/lib/data/batches";
import { formatDate, isSoldOut, soldPercent } from "@/lib/format";

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * Prerender every mock batch at build time so each page ships its own
 * title/meta description inside the static HTML head (request-time
 * metadata streams after </head>, which SEO audits and some crawlers
 * never see). Unknown ids still 404 via src/proxy.ts.
 */
export async function generateStaticParams() {
  return getAllBatchIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: Params) {
  const { id } = await params;
  const batch = await getBatchById(id);
  if (!batch) return { title: "Batch not found" };
  return {
    title: batch.title,
    description: `${batch.cropName} from ${batch.farmName}, ${batch.district}. ${batch.availableKg} kg available at ৳${batch.pricePerKg}/kg — orders close ${formatDate(batch.harvestDate)}.`,
  };
}

const STATUS_META = {
  open: { label: "Open for pre-order", tone: "open" as const },
  dispatched: { label: "Dispatched", tone: "soon" as const },
  delivered: { label: "Delivered", tone: "closed" as const },
  cancelled: { label: "Cancelled", tone: "danger" as const },
};

/**
 * Batch detail page: image + operator summary on the left, facts and the
 * live pre-order panel on the right, related batches below. Unknown ids
 * render the themed 404 via notFound().
 */
export default async function BatchDetailPage({ params }: Params) {
  const { id } = await params;
  const batch = await getBatchById(id);
  if (!batch) notFound();

  const soldOut = isSoldOut(batch);
  const status = soldOut
    ? { label: "Sold out", tone: "closed" as const }
    : STATUS_META[batch.status];
  const percent = soldPercent(batch);

  const related = (
    await getBatches({ category: batch.category, pageSize: 6 })
  ).batches
    .filter((b) => b._id !== batch._id)
    .slice(0, 3);

  const facts = [
    { label: "Orders close", value: formatDate(batch.harvestDate) },
    { label: "District", value: batch.district },
    { label: "Minimum order", value: `${batch.minOrderKg} kg` },
    { label: "Delivery charge", value: `৳${batch.deliveryCharge}` },
  ];

  return (
    <div className="bg-background">
      <Container className="py-8 sm:py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/batches" className="transition-colors hover:text-primary">
                Harvest Batches
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="line-clamp-1 font-medium text-heading">
              {batch.cropName}
            </li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
          {/* ---------- Left: image + operator ---------- */}
          <div className="flex flex-col gap-6">
            <div className="relative overflow-hidden rounded-2xl border border-border shadow-sm">
              <SmartImage
                src={batch.image}
                alt={batch.title}
                priority
                sizes="(max-width: 1024px) 92vw, 55vw"
                fallbackEmoji="🌾"
                className="aspect-[4/3] w-full"
              />
              <div className="absolute top-4 left-4">
                <Badge tone={status.tone} dot>
                  {status.label}
                </Badge>
              </div>
            </div>

            {/* Operator summary */}
            <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
              <div className="flex items-start gap-4">
                <span
                  aria-hidden
                  className="grid size-12 shrink-0 place-items-center rounded-xl bg-accent/25 text-xl dark:text-primary"
                >
                  🚜
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold tracking-wider text-primary uppercase">
                    Sold by
                  </p>
                  <p className="mt-0.5 truncate text-lg font-semibold text-heading">
                    {batch.farmName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {batch.operatorName} · {batch.district}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
                <Badge tone="info">Verified operator</Badge>
                <Badge tone="neutral">📍 {batch.district}</Badge>
                <Badge tone="neutral">{batch.category}</Badge>
              </div>
            </div>
          </div>

          {/* ---------- Right: facts + order panel ---------- */}
          <div className="flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold tracking-wider text-primary uppercase">
                  {batch.category}
                </span>
                <span aria-hidden className="text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground">
                  Posted {formatDate(batch.createdAt)}
                </span>
              </div>
              <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-heading sm:text-4xl">
                {batch.title}
              </h1>
              <p className="mt-4 leading-relaxed text-muted-foreground">
                {batch.description}
              </p>
            </div>

            {/* Reservation progress */}
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold text-heading">
                  {soldOut ? "Fully reserved" : `${batch.availableKg} kg still available`}
                </span>
                <span className="text-muted-foreground">{percent}% reserved</span>
              </div>
              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${percent}% of this batch reserved`}
              >
                <div
                  className={soldOut ? "h-full rounded-full bg-muted-foreground/50" : "h-full rounded-full bg-accent"}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>

            {/* Key facts */}
            <dl className="grid grid-cols-2 gap-3">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl border border-border bg-surface p-4"
                >
                  <dt className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-heading">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>

            <OrderPanel batch={batch} />
          </div>
        </div>

        {/* ---------- Related batches ---------- */}
        {related.length > 0 && (
          <section className="mt-14 border-t border-border pt-10 sm:mt-16">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
                  Keep browsing
                </p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                  More {batch.category.toLowerCase()} batches
                </h2>
              </div>
              <Link
                href={`/batches?category=${encodeURIComponent(batch.category)}`}
                className="shrink-0 text-sm font-semibold text-primary transition-colors hover:underline"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((b, i) => (
                <Reveal key={b._id} delay={i * 0.07} className="h-full">
                  <BatchCard batch={b} />
                </Reveal>
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
