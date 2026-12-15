// ─────────────────────────────────────────────────────────────
// GooseJobs demo — design tokens
// Swap these to match the real GooseJobs brand.
// ─────────────────────────────────────────────────────────────

export const C = {
  // canvas + surfaces
  bg: "#F3F1EC",
  window: "#FFFFFF",
  content: "#FCFBF9",
  sidebar: "#F6F4F0",
  surface: "#FFFFFF",
  sunken: "#F4F2EE",

  // text
  ink: "#141411",
  ink2: "#3B3B42",
  muted: "#6B6B73",
  faint: "#A1A1A9",

  // lines
  line: "#ECEAE5",
  lineStrong: "#DCD9D2",

  // brand accent — sampled from the logo (beak + tie)
  accent: "#DA7F4B",
  accentSoft: "#FBEFE6",
  accentLine: "#F1CDB5",
  accentInk: "#A9522A",

  // logo palette
  cream: "#FBEED3",
  teal: "#A2BAB3",
  tealDeep: "#778D8E",
  glove: "#FFFDF8",
  gloveShade: "#EFE6D6",

  // semantic
  green: "#16A34A",
  greenSoft: "#E9F8EF",
  amber: "#D97706",
  amberSoft: "#FEF4E2",
  blue: "#2563EB",
  blueSoft: "#EAF1FF",
  violet: "#7C3AED",
  violetSoft: "#F2ECFE",
} as const;

export const SHADOW = {
  xs: "0 1px 2px rgba(20,20,22,0.05)",
  card: "0 1px 2px rgba(20,20,22,0.04), 0 4px 14px rgba(20,20,22,0.04)",
  lift: "0 2px 4px rgba(20,20,22,0.05), 0 14px 34px rgba(20,20,22,0.10)",
  pop: "0 4px 10px rgba(20,20,22,0.06), 0 24px 60px rgba(20,20,22,0.16)",
  window: "0 2px 6px rgba(20,20,22,0.05), 0 30px 80px rgba(20,20,22,0.14), 0 60px 140px rgba(20,20,22,0.10)",
} as const;

export const BRAND = {
  name: "GooseJobs",
  tagline: "Your AI copilot for the entire job search.",
  outroLine: "Find it. Tailor it. Land it.",
  cta: "Get started free",
  // Placeholder — replace with the real domain (shown in the browser URL bar + outro).
  appDomain: "app.goosejobs.com",
  siteUrl: "goosejobs.com",
} as const;
