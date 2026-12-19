import { cn } from "@/lib/utils";

export type BadgeTone =
  | "open"
  | "soon"
  | "closed"
  | "danger"
  | "neutral"
  | "info";

/**
 * Status/label chip used for batch status, categories, roles, districts…
 * Every tone is built from theme tokens only (no hardcoded colors).
 */
const toneClasses: Record<BadgeTone, string> = {
  /* Harvest orders open — brand green tint. */
  open: "bg-primary/15 text-primary",
  /* Closing soon / attention — solid harvest gold (dark text keeps contrast). */
  soon: "bg-accent text-accent-foreground",
  /* Sold out / dispatched / finished — quiet neutral. */
  closed: "bg-muted text-muted-foreground",
  /* Errors, cancellations. */
  danger: "bg-danger/15 text-danger",
  /* Default label (category, district…). */
  neutral: "bg-surface text-muted-foreground border border-border",
  /* Informational (e.g. min order, delivery). */
  info: "bg-secondary/12 text-secondary dark:text-primary",
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
  /** Optional leading status dot. */
  dot?: boolean;
}

export function Badge({
  tone = "neutral",
  className,
  children,
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 " +
          "text-xs font-semibold whitespace-nowrap",
        toneClasses[tone],
        className
      )}
    >
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
