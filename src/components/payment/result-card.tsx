import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ResultCardProps {
  emoji: string;
  title: string;
  description: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  /** Honest footnote about payment state — no promises we can't keep. */
  note?: string;
  className?: string;
}

/**
 * Themed payment-result card shared by /payment/fail and /payment/cancel:
 * one icon, a clear state explanation and two safe exits (batches + orders).
 * Layout mirrors EmptyState/ResultShell so the public shell stays uniform.
 * Colors come from theme tokens only.
 */
export function ResultCard({
  emoji,
  title,
  description,
  primary,
  secondary,
  note,
  className,
}: ResultCardProps) {
  return (
    <div
      className={cn(
        "mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-sm",
        className
      )}
    >
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-2xl bg-muted text-3xl"
      >
        {emoji}
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-heading">
        {title}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Button href={primary.href} variant="primary" size="md">
          {primary.label}
        </Button>
        <Button href={secondary.href} variant="outline" size="md">
          {secondary.label}
        </Button>
      </div>

      {note && (
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          {note}
        </p>
      )}
    </div>
  );
}
