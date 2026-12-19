import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Hide the wordmark on very small screens (not used by the navbar). */
  compact?: boolean;
}

/**
 * KrishiHaat brand mark + wordmark — identical on navbar, footer, 404 and
 * every future layout (one source of truth per the requirements).
 */
export function Logo({ className, compact = false }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
      aria-label="KrishiHaat home"
    >
      <span
        aria-hidden
        className="grid size-9 place-items-center rounded-xl bg-accent/25 text-secondary transition-colors group-hover:bg-accent/40 dark:text-primary"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5"
        >
          <path d="M12 21v-8.5" />
          <path d="M12 12.5C12 9 9.6 6.5 6.2 6c-.4 3.4 2.2 6.5 5.8 6.5Z" />
          <path d="M12.6 13.4c.2-3.4 2.4-6 5.7-6.9.5 3.4-2 6.6-5.7 6.9Z" />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-xl font-semibold tracking-tight text-heading">
          Krishi<span className="text-primary">Haat</span>
        </span>
      )}
    </Link>
  );
}
