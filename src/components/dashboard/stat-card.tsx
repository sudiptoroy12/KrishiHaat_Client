import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  /** Already formatted (caller applies currency/units). */
  value: string | number;
  hint?: string;
  className?: string;
}

/**
 * KPI tile for every dashboard overview — surface card, theme tokens
 * only, large tabular numerals so columns line up.
 */
export function StatCard({ label, value, hint, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-surface p-5 shadow-sm",
        className
      )}
    >
      <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-heading tabular-nums">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
