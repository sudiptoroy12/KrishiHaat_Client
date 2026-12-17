import { cn } from "@/lib/utils";

/** Accessible loading spinner for loading states and async buttons. */
export function LoadingSpinner({
  className,
  label = "Loading",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block size-8 animate-spin rounded-full border-2 border-current border-t-transparent",
        className
      )}
    />
  );
}
