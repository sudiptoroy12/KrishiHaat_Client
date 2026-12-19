/** Small shared UI helpers (no dependencies). */

/** Join truthy class names — a tiny clsx-style helper. */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

// Formatting helpers (formatBDT, formatDate, soldPercent…) live in
// src/lib/format.ts — one source of truth for every date/money display.
