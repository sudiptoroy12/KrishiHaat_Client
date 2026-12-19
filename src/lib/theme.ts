/**
 * Centralized theme helpers for non-DOM consumers (charts, badges, canvas).
 *
 * CSS variables can't be used directly in some libraries (e.g. Recharts needs
 * concrete color strings), so this exports `var(--token)` strings that resolve
 * to the active theme at runtime — swap the theme and the charts restyle
 * automatically. Never hardcode palette hex values in components.
 */

/** Page / surface backgrounds. */
export const chartColors = {
  background: "var(--background)",
  surface: "var(--surface)",
  border: "var(--border)",
  text: "var(--text)",
  mutedForeground: "var(--muted-foreground)",
} as const;

/**
 * Ordered categorical series palette (charts, badges, avatars).
 * Works in both themes — contrast is verified by scripts/verify-contrast.mjs.
 */
export const seriesPalette = [
  "var(--primary)",
  "var(--accent)",
  "var(--secondary)",
  "var(--muted-foreground)",
] as const;

/** Semantic status colors for badges/dots (spec §4 — never brand colors). */
export const statusColors = {
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
  info: "var(--info)",
  neutral: "var(--muted-foreground)",
} as const;

/** Resolve a token to its raw hex value (for canvas/WebGL consumers). */
export function resolveThemeColor(token: keyof typeof chartColors): string {
  if (typeof document === "undefined") return "";
  const cssVar = token.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
  return getComputedStyle(document.documentElement)
    .getPropertyValue(`--${cssVar}`)
    .trim();
}
