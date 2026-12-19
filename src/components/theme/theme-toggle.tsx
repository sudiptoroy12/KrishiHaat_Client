"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

/* Mounted guard without setState-in-effect: server snapshot is false,
   client snapshot is true — React swaps them right after hydration. */
const subscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

interface ThemeToggleProps {
  className?: string;
  /** Show a text label next to the icon on sm+ screens. */
  showLabel?: boolean;
}

/**
 * Light/dark theme switch.
 * - Inline sun & moon SVGs (no icon dependency).
 * - Screen-reader friendly: real <button>, dynamic aria-label/title,
 *   visible focus ring, 40px+ touch target.
 * - Mounted guard avoids a hydration mismatch (server renders one value,
 *   the client knows the stored preference).
 */
export function ThemeToggle({ className, showLabel = false }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientMounted,
    getServerMounted
  );

  const isDark = mounted && resolvedTheme === "dark";

  const toggle = () => setTheme(isDark ? "light" : "dark");

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "inline-flex h-10 min-w-10 items-center justify-center gap-2 rounded-lg",
        "border border-border bg-surface text-foreground",
        "transition-colors hover:border-primary hover:text-primary",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        showLabel && "px-3 sm:px-4",
        "aria-pressed:shadow-sm",
        className
      )}
    >
      <span className="relative flex size-5 items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {isDark ? (
            <motion.svg
              key="moon"
              initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
            </motion.svg>
          ) : (
            <motion.svg
              key="sun"
              initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
              animate={{ rotate: 0, opacity: 1, scale: 1 }}
              exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="absolute size-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </motion.svg>
          )}
        </AnimatePresence>
      </span>
      {showLabel && (
        <span className="hidden text-sm font-medium sm:inline">
          {isDark ? "Light" : "Dark"}
        </span>
      )}
      {/* Reserve space so the icon swap never reflows the layout. */}
      <span className="sr-only">{isDark ? "Dark mode" : "Light mode"}</span>
    </button>
  );
}
