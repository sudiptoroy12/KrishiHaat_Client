import { cn } from "@/lib/utils";

interface EmptyStateProps {
  emoji?: string;
  title: string;
  description: string;
  /** Optional action (e.g. "Clear filters" button). */
  action?: React.ReactNode;
  className?: string;
}

/** Friendly empty result state used across listing pages. */
export function EmptyState({
  emoji = "🌾",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-surface px-6 py-16 text-center",
        className
      )}
    >
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-2xl bg-muted text-3xl"
      >
        {emoji}
      </span>
      <h3 className="text-lg font-semibold text-heading">{title}</h3>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action}
    </div>
  );
}
