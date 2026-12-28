import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Small gold eyebrow above the title (e.g. "Open Harvest Batches"). */
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
  className?: string;
  /** Optional element rendered under the heading (filters, links…). */
  children?: React.ReactNode;
  /**
   * Optional element on the same row as the title — pushed to the far
   * edge (Gofar's "view all →" link pattern). Omit for the classic
   * centered heading; existing callers are unaffected.
   */
  headerAction?: React.ReactNode;
}

/** One heading style reused by every homepage section for visual rhythm. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
  children,
  headerAction,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "mb-10 flex flex-col gap-3 md:mb-12",
        centered && "items-center text-center",
        !centered && "items-start text-left",
        className
      )}
    >
      {eyebrow && (
        <span className="text-xs font-bold tracking-[0.18em] text-primary uppercase">
          {eyebrow}
        </span>
      )}
      {headerAction ? (
        <div
          className={cn(
            "flex w-full flex-wrap items-center gap-4",
            centered ? "justify-center" : "justify-between"
          )}
        >
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
            {title}
          </h2>
          {headerAction}
        </div>
      ) : (
        <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
          {title}
        </h2>
      )}
      {description && (
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {children}
    </div>
  );
}
