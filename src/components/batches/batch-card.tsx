import Link from "next/link";
import type { Batch } from "@/types";
import { Badge } from "@/components/ui/badge";
import { SmartImage } from "@/components/ui/smart-image";
import { cn } from "@/lib/utils";
import { formatBDT, formatDate, isSoldOut, soldPercent } from "@/lib/format";

interface BatchCardProps {
  batch: Batch;
  className?: string;
}

const STATUS_META: Record<
  Batch["status"],
  { label: string; tone: "open" | "soon" | "closed" | "danger" }
> = {
  open: { label: "Open for pre-order", tone: "open" },
  dispatched: { label: "Dispatched", tone: "soon" },
  delivered: { label: "Delivered", tone: "closed" },
  cancelled: { label: "Cancelled", tone: "danger" },
};

/**
 * The single harvest-batch card used on the homepage and the listing grid.
 * Fixed image ratio + flex layout keep every card the same height.
 */
export function BatchCard({ batch, className }: BatchCardProps) {
  const soldOut = isSoldOut(batch);
  const status = soldOut
    ? { label: "Sold out", tone: "closed" as const }
    : STATUS_META[batch.status];
  const percent = soldPercent(batch);

  return (
    <Link
      href={`/batches/${batch._id}`}
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface",
        "shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
    >
      {/* Fixed 16:10 image — equal ratios across every card. */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <SmartImage
          src={batch.image}
          alt={batch.title}
          fallbackEmoji="🌾"
          className="h-full w-full"
          imgClassName="transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <div className="absolute top-3 left-3">
          <Badge tone={status.tone} dot>
            {status.label}
          </Badge>
        </div>
        <div className="absolute right-3 bottom-3 rounded-full bg-surface/90 px-2.5 py-1 text-xs font-bold text-heading shadow-sm backdrop-blur">
          {formatBDT(batch.pricePerKg)}/kg
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold tracking-wider text-primary uppercase">
            {batch.category}
          </span>
          <span className="text-xs text-muted-foreground">
            {batch.district}
          </span>
        </div>

        <h3 className="line-clamp-2 text-lg leading-snug font-semibold text-heading transition-colors group-hover:text-primary">
          {batch.title}
        </h3>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-3.5" aria-hidden>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 11h18" />
            </svg>
            {formatDate(batch.harvestDate)}
          </span>
          <span aria-hidden>·</span>
          <span>{batch.minOrderKg} kg min</span>
        </div>

        <div className="mt-auto flex flex-col gap-1.5">
          {/* Reservation progress — the core "batch" concept at a glance. */}
          <div
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${percent}% of this batch reserved`}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all",
                soldOut ? "bg-muted-foreground/50" : "bg-accent"
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-heading">
              {soldOut ? "Fully reserved" : `${batch.availableKg} kg left`}
            </span>
            <span className="text-muted-foreground">{percent}% reserved</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <span className="line-clamp-1">{batch.farmName}</span>
          <span
            aria-hidden
            className="font-semibold text-primary transition-transform group-hover:translate-x-0.5"
          >
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
