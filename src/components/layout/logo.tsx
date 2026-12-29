import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Visual size preset — navbar uses default, footer uses the larger preset. */
  size?: "default" | "footer";
}

/**
 * KrishiHaat brand logo lockup — one source of truth for navbar (and its
 * fallback), footer, auth shell and dashboard header.
 * The asset is trimmed to its artwork bounds (1407×553, ~2.54:1) and rendered
 * at `w-auto` with matching intrinsic dimensions so it is never stretched.
 * In dark mode the deep-green lettering sits on a token-backed cream chip
 * (`dark:bg-heading`) so both wordmark colors stay legible on espresso.
 */
export function Logo({ className, size = "default" }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group flex shrink-0 items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
      aria-label="KrishiHaat home"
    >
      <span className="inline-flex shrink-0 items-center rounded-xl dark:bg-heading dark:px-2.5 dark:py-1.5">
        <Image
          src="/krishihaat-logo.png"
          alt="KrishiHaat"
          width={1407}
          height={553}
          sizes={size === "footer" ? "130px" : "110px"}
          className={cn(
            "w-auto shrink-0 object-contain",
            size === "footer" ? "h-11 sm:h-12" : "h-9 sm:h-10"
          )}
        />
      </span>
    </Link>
  );
}
