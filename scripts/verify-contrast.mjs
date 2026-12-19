/**
 * WCAG contrast verification for the KrishiHaat Espresso + Pistachio tokens.
 * Run: node scripts/verify-contrast.mjs
 *
 * Checks every meaningful text/background pairing in BOTH themes against
 * WCAG 2.1: 4.5:1 for normal text, 3:1 for large text & UI components.
 * Status colors (success/warning/error/info) are verified separately from
 * brand colors — spec §4 requires semantic colors for app states.
 */

const light = {
  background: "#F7F5ED", // warm cream
  surface: "#FFFFFF",
  surface2: "#EEEDE3", // secondary surface
  primary: "#75845B", // muted olive
  primaryHover: "#64734B",
  primaryInk: "#64734B", // brand-colored text (derived)
  secondary: "#C8D99A", // pistachio
  secondaryForeground: "#211F1A",
  accent: "#B8794E", // caramel
  accentForeground: "#211F1A",
  text: "#45443B", // body text
  heading: "#211F1A", // main text
  mutedForeground: "#716F63",
  border: "#E4E1D5",
  primaryForeground: "#FFFFFF",
  danger: "#B63F3F",
  dangerForeground: "#FFFFFF",
  success: "#347A42",
  successForeground: "#FFFFFF",
  warning: "#A66B20",
  warningForeground: "#FFFFFF",
  info: "#426B85",
  infoForeground: "#FFFFFF",
};

const dark = {
  background: "#211F1A", // espresso
  surface: "#2B2922",
  surface2: "#38362C", // secondary surface
  primary: "#C8D99A", // pistachio
  primaryHover: "#D7E5B0",
  primaryInk: "#C8D99A", // brand-colored text (derived)
  secondary: "#75845B", // muted olive
  secondaryForeground: "#211F1A",
  accent: "#D9A66F", // caramel
  accentForeground: "#211F1A",
  text: "#DDD7C9", // body text
  heading: "#F5F0E7", // main text
  mutedForeground: "#B8B1A3",
  border: "#484438",
  primaryForeground: "#211F1A",
  danger: "#F08080",
  dangerForeground: "#211F1A",
  success: "#83C98A",
  successForeground: "#211F1A",
  warning: "#E9BC70",
  warningForeground: "#211F1A",
  info: "#8BBBD5",
  infoForeground: "#211F1A",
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
const pairs = (p, theme) => [
  [p.text, p.background, "body text on background", 4.5],
  [p.text, p.surface, "body text on surface", 4.5],
  [p.text, p.surface2, "body text on secondary surface", 4.5],
  [p.mutedForeground, p.background, "muted text on background", 4.5],
  [p.mutedForeground, p.surface, "muted text on surface", 4.5],
  [p.heading, p.background, "main text on background", 4.5],
  [p.heading, p.surface, "main text on surface", 4.5],
  [p.primaryInk, p.background, "brand text/links on background", 4.5],
  [p.primaryInk, p.surface, "brand text on surface", 4.5],
  // Filled controls. LIGHT decision: solid fills use the spec's primary-hover
  // shade #64734B (white label 5.13:1 ✓) because white on #75845B is only
  // 4.03:1 — no palette foreground reaches 4.5:1 on the mid-tone olive.
  // DARK: pistachio #C8D99A + espresso label is 10.86:1, so primary stays.
  [
    p.primaryForeground,
    theme === "light" ? p.primaryHover : p.primary,
    "primary button label",
    4.5,
  ],
  // The spec's own §2 pairing, documented at the UI/large-text tier it meets.
  ...(theme === "light"
    ? [
        [
          p.primaryForeground,
          p.primary,
          "spec pairing white on #75845B (UI/large tier)",
          3,
        ],
      ]
    : []),
  // CTA band: light uses secondary fill, dark flips to primary fill (both pistachio)
  [
    p.secondaryForeground,
    theme === "light" ? p.secondary : p.primary,
    "CTA band label on pistachio",
    4.5,
  ],
  // Secondary button: light = solid pistachio; dark = 15% pistachio tint over
  // the espresso background (precomputed blend), label in primary-ink.
  ...(theme === "light"
    ? [
        [
          p.secondaryForeground,
          p.secondary,
          "secondary button label (light)",
          4.5,
        ],
      ]
    : []),
  ...(theme === "dark"
    ? [
        [
          p.primaryInk,
          "#3A3B2D", // primary at 15% over background — see button.tsx
          "secondary button label (dark)",
          4.5,
        ],
      ]
    : []),
  [p.accentForeground, p.accent, "accent button/badge label", 4.5],
  // Semantic status colors (spec §4) — never brand colors
  [p.dangerForeground, p.danger, "error badge label", 4.5],
  [p.danger, p.background, "error text on background", 4.5],
  [p.danger, p.surface, "error text on surface", 4.5],
  [p.successForeground, p.success, "success badge label", 4.5],
  [p.success, p.surface, "success text on surface", 4.5],
  // WARNING light decision: #A66B20 caps at 4.43:1 with any palette color,
  // so in light mode it is used for icons/dots/borders only (3:1 UI tier)
  // and badge labels stay neutral. Dark warning passes 4.5:1 normally.
  ...(theme === "light"
    ? [
        [p.warning, p.surface, "warning icon/dot vs surface (UI)", 3],
        [p.warning, p.background, "warning border vs background (UI)", 3],
      ]
    : [
        [p.warningForeground, p.warning, "warning badge label", 4.5],
        [p.warning, p.surface, "warning text on surface", 4.5],
      ]),
  [p.infoForeground, p.info, "info badge label", 4.5],
  [p.info, p.surface, "info text on surface", 4.5],
  // Non-text UI that identifies a control (WCAG 1.4.11 — 3:1)
  [p.primary, p.surface, "primary control vs surface (UI)", 3],
  [p.primary, p.background, "primary focus ring vs background (UI)", 3],
  [p.accent, p.surface, "accent control vs surface (UI)", 3],
];

/**
 * Informational only — these pairings are decorative, so WCAG 1.4.11 does not
 * require 3:1 (the component is identified by its text label, not the border):
 *  - card/divider borders (not interactive controls),
 *  - tinted fills used behind labeled badges.
 */
const decorativePairs = (p) => [
  [p.border, p.surface, "border vs surface (decorative)", 3],
  [p.border, p.background, "border vs background (decorative)", 3],
  [p.surface2, p.surface, "secondary surface vs surface (decorative)", 3],
];

let failures = 0;

for (const [name, palette, key] of [
  ["LIGHT", light, "light"],
  ["DARK", dark, "dark"],
]) {
  console.log(`\n=== ${name} THEME ===`);
  for (const [fg, bg, label, min] of pairs(palette, key)) {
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
