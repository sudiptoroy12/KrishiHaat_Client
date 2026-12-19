/**
 * WCAG contrast verification for the KrishiHaat design tokens.
 * Run: node scripts/verify-contrast.mjs
 *
 * Checks every meaningful text/background pairing in BOTH themes against
 * WCAG 2.1: 4.5:1 for normal text, 3:1 for large text & UI components.
 */

const light = {
  background: "#F7F8F2",
  surface: "#FFFFFF",
  primary: "#176B50",
  secondary: "#0E4938",
  accent: "#D9A441",
  text: "#26352E",
  border: "#E2E8DF",
  primaryForeground: "#FFFFFF",
  secondaryForeground: "#FFFFFF",
  accentForeground: "#26352E",
  danger: "#B42318",
  dangerForeground: "#FFFFFF",
  muted: "#EEF1E9",
  mutedForeground: "#5B6B62",
  heading: "#0E4938",
};

const dark = {
  background: "#101C18",
  surface: "#192923",
  primary: "#65C99A",
  secondary: "#2B4538",
  accent: "#E2B65D",
  text: "#EDF4EF",
  border: "#304238",
  primaryForeground: "#101C18",
  secondaryForeground: "#EDF4EF",
  accentForeground: "#101C18",
  danger: "#FF6B5E",
  dangerForeground: "#101C18",
  muted: "#21322B",
  mutedForeground: "#A7B8AE",
  heading: "#EDF4EF",
};

const toRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const luminance = (hex) => {
  const [r, g, b] = toRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** [foreground, background, label, minimum required] — WCAG 2.1 required. */
const pairs = (p) => [
  [p.text, p.background, "body text on background", 4.5],
  [p.text, p.surface, "body text on surface", 4.5],
  [p.text, p.muted, "body text on muted fill", 4.5],
  [p.mutedForeground, p.background, "muted text on background", 4.5],
  [p.mutedForeground, p.surface, "muted text on surface", 4.5],
  [p.primary, p.background, "primary text/links on background", 4.5],
  [p.primary, p.surface, "primary text on surface", 4.5],
  [p.heading, p.background, "heading on background", 4.5],
  [p.heading, p.surface, "heading on surface", 4.5],
  [p.primaryForeground, p.primary, "primary button label", 4.5],
  [p.secondaryForeground, p.secondary, "secondary button label", 4.5],
  [p.accentForeground, p.accent, "accent badge label", 4.5],
  [p.dangerForeground, p.danger, "danger button label", 4.5],
  [p.danger, p.background, "danger text on background", 4.5],
  // Non-text UI that identifies a control (WCAG 1.4.11 — 3:1)
  [p.primary, p.surface, "primary control vs surface (UI)", 3],
];

/**
 * Informational only — these pairings are decorative, so WCAG 1.4.11 does not
 * require 3:1 (the component is identified by its text label, not the border):
 *  - card/divider borders (not interactive controls),
 *  - accent fills used behind labeled badges.
 * Form-control borders must be paired with a visible label (later phase).
 */
const decorativePairs = (p) => [
  [p.border, p.surface, "border vs surface (decorative)", 3],
  [p.border, p.background, "border vs background (decorative)", 3],
  [p.accent, p.surface, "accent fill vs surface (decorative)", 3],
];

let failures = 0;

for (const [name, palette] of [
  ["LIGHT", light],
  ["DARK", dark],
]) {
  console.log(`\n=== ${name} THEME ===`);
  for (const [fg, bg, label, min] of pairs(palette)) {
    const r = ratio(fg, bg);
    const ok = r >= min;
    if (!ok) failures++;
    console.log(
      `${ok ? "PASS" : "FAIL"}  ${r.toFixed(2)}:1 (need ${min}) — ${label}  [${fg} on ${bg}]`
    );
  }
  for (const [fg, bg, label, min] of decorativePairs(palette)) {
    const r = ratio(fg, bg);
    const note = r >= min ? "" : "  (below 3:1 — acceptable, decorative only)";
    console.log(
      `INFO  ${r.toFixed(2)}:1 (ref ${min}) — ${label}  [${fg} on ${bg}]${note}`
    );
  }
}

console.log(
  failures === 0
    ? "\n✓ All contrast checks passed."
    : `\n✗ ${failures} contrast check(s) failed.`
);
process.exit(failures === 0 ? 0 : 1);
