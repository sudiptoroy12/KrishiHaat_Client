import { cn } from "@/lib/utils";

/** Centered page container — one consistent width/spacing everywhere. */
export function Container({
  className,
  id,
  children,
}: {
  className?: string;
  /** Optional DOM id (e.g. scroll targets). */
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      {children}
    </div>
  );
}
