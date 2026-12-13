// ─────────────────────────────────────────────────────────────
// Single source of truth for timing (30 fps).
// Cursor, camera, captions and every UI state read from here,
// so a click and the button it presses can never drift apart.
// ─────────────────────────────────────────────────────────────
import { TARGET, W, H, WIN } from "./geometry";
import type { Variant } from "./variant";

export const FPS = 30;
export const DURATION = 1056; // ≈ 35 s

export const T = {
  // intro: logo pops in, then flies into the sidebar as the window rises
  logoIn: 4,
  taglineIn: 20,
  taglineOut: 44,
  logoFly: 50,
  logoLand: 92,
  winIn: 58,

  // 1 · matches
  matchesIn: 66,
  cursorIn: 100,
  clickJob: 174,

  // 2 · company intel + ask
  jobIn: 184,
  clickInput: 250,
  typeStart: 256,
  typeDur: 46,
  clickSend: 322,
  thinkStart: 326,
  answerStart: 346,
  stepsStart: 370,
  sourcesIn: 408,
  clickTailor: 486,

  // 3 · tailor resume
  resumeIn: 494,
  rewriteA: 518,
  rewriteB: 550,
  tailorDone: 594,
  clickApply: 640,

  // 4 · autofill on the ATS
  applyIn: 648,
  extIn: 662,
  clickAutofill: 706,
  fillDone: 810,
  clickSubmit: 852,
  submitDone: 866,

  // 5 · tracker
  trackerIn: 880,
  newCard: 896,
  toastIn: 906,
  cursorOut: 930,

  // outro
  outro: 950,
};

// ── Cursor ──────────────────────────────────────────────────
export type Pt = { x: number; y: number };
export type CursorMove = { at: number; dur: number; to: Pt; arc?: number };

export const CURSOR_START: Pt = TARGET.start;

export const CURSOR_MOVES: CursorMove[] = [
  { at: 118, dur: 42, to: TARGET.jobCard, arc: 0.14 },
  { at: 212, dur: 32, to: TARGET.chatInput, arc: -0.12 },
  { at: 258, dur: 18, to: TARGET.chatAside, arc: 0.1 },
  { at: 302, dur: 16, to: TARGET.chatSend, arc: -0.12 },
  { at: 450, dur: 30, to: TARGET.tailor, arc: 0.12 },
  { at: 500, dur: 34, to: TARGET.resumeRest, arc: -0.1 },
  { at: 602, dur: 32, to: TARGET.resumeApply, arc: 0.1 },
  { at: 668, dur: 32, to: TARGET.autofill, arc: -0.12 },
  { at: 814, dur: 32, to: TARGET.submit, arc: 0.1 },
  { at: 880, dur: 30, to: TARGET.rest, arc: -0.08 },
];

export const CLICKS = [T.clickJob, T.clickInput, T.clickSend, T.clickTailor, T.clickApply, T.clickAutofill, T.clickSubmit];

export const CURSOR_VISIBLE = { in: T.cursorIn, out: T.cursorOut };

// ── Camera (Screen-Studio-style zoom) ───────────────────────
// s = zoom, x/y = focus point on the canvas. Focus is clamped so
// the zoomed view never leaves the browser window.
export type CamKey = { f: number; s: number; x: number; y: number };
const CX = W / 2;
const CY = H / 2;

export const CAMERA: CamKey[] = [
  { f: 0, s: 1, x: CX, y: CY },
  { f: 232, s: 1, x: CX, y: CY },
  { f: 264, s: 1.5, x: 1492, y: 608 }, // chat panel
  { f: 446, s: 1.5, x: 1492, y: 608 },
  { f: 476, s: 1, x: CX, y: CY },
  { f: 508, s: 1, x: CX, y: CY },
  { f: 536, s: 1.3, x: 1000, y: 500 }, // resume bullets + score
  { f: 598, s: 1.3, x: 1000, y: 500 },
  { f: 626, s: 1, x: CX, y: CY },
  { f: 710, s: 1, x: CX, y: CY },
  { f: 738, s: 1.45, x: 560, y: 380 }, // form, top
  { f: 800, s: 1.45, x: 560, y: 720 }, // form, bottom
  { f: 812, s: 1.45, x: 560, y: 720 },
  { f: 838, s: 1, x: CX, y: CY },
  { f: DURATION, s: 1, x: CX, y: CY },
];

// ── Captions ────────────────────────────────────────────────
export const CAPTIONS = [
  { from: 92, to: 182, n: 1, text: "Roles ranked against your profile" },
  { from: 190, to: 484, n: 2, text: "Company intel, with answers grounded in real sources" },
  { from: 494, to: 640, n: 3, text: "Your resume, tailored to every job" },
  { from: 650, to: 872, n: 4, text: "One-click autofill on any application" },
  { from: 882, to: 946, n: 5, text: "Every application tracked for you" },
];

// ── Embed (landing-page hero) loop ──────────────────────────
export const EMBED = {
  w: WIN.w,
  h: WIN.h,
  inFrame: 62, // content area still empty → matches fade in
  outFrame: 946, // UI has reset to the matches screen → seamless loop
  resetAt: 924, // tracker fades out, sidebar + URL slide back to Matches
};

/** Chapters for the hero player (website imports these). */
export const CHAPTERS = [
  {
    id: "match",
    n: "01",
    label: "Match",
    title: "Roles ranked against your profile",
    blurb: "Every listing is scored on how well it fits your resume, not on recency or sponsored placement.",
    from: EMBED.inFrame,
    to: T.jobIn,
    soon: false,
  },
  {
    id: "intel",
    n: "02",
    label: "Company intel",
    title: "Ask anything about a company",
    blurb: "Pay bands, team size and the interview process will come with cited sources.",
    from: T.jobIn,
    to: T.resumeIn,
    soon: true,
  },
  {
    id: "tailor",
    n: "03",
    label: "Tailor",
    title: "Your resume, tailored to every job",
    blurb: "Bullets rewritten from your real experience to hit the keywords this role screens for.",
    from: T.resumeIn,
    to: T.applyIn,
    soon: false,
  },
  {
    id: "apply",
    n: "04",
    label: "Autofill",
    title: "One-click autofill on any application",
    blurb: "The Chrome copilot will fill every field with your tailored documents. You review and submit.",
    from: T.applyIn,
    to: T.trackerIn,
    soon: true,
  },
  {
    id: "track",
    n: "05",
    label: "Track",
    title: "Every application tracked for you",
    blurb: "Saved → applied → interview → offer, with follow-up reminders built in.",
    from: T.trackerIn,
    to: EMBED.outFrame,
    soon: false,
  },
] as const;

export type Chapter = (typeof CHAPTERS)[number];

// ── Browser URL bar ─────────────────────────────────────────
const URLS_BASE = [
  { at: 0, host: "app", path: "/matches" },
  { at: T.jobIn, host: "app", path: "/companies/northwind" },
  { at: T.resumeIn, host: "app", path: "/resume/tailor" },
  { at: T.applyIn, host: "careers.northwind.io", path: "/jobs/senior-ml-engineer/apply" },
  { at: T.trackerIn, host: "app", path: "/tracker" },
];
export const urlsFor = (v: Variant) =>
  v === "embed" ? [...URLS_BASE, { at: EMBED.resetAt + 2, host: "app", path: "/matches" }] : URLS_BASE;

// ── Sidebar active item ─────────────────────────────────────
const NAV_BASE = [
  { at: T.jobIn, to: 1 },
  { at: T.resumeIn, to: 2 },
  { at: T.trackerIn, to: 3 },
];
export const navStepsFor = (v: Variant) => (v === "embed" ? [...NAV_BASE, { at: EMBED.resetAt + 2, to: 0 }] : NAV_BASE);

// ── Autofill schedule (ATS form) ────────────────────────────
export type FillKey = "first" | "last" | "email" | "phone" | "linkedin" | "resume" | "why";
export const FILL: { key: FillKey; start: number; dur: number; value: string }[] = [
  { key: "first", start: 714, dur: 7, value: "Alex" },
  { key: "last", start: 722, dur: 8, value: "Martin" },
  { key: "email", start: 731, dur: 11, value: "alex@martin.dev" },
  { key: "phone", start: 743, dur: 10, value: "+351 912 345 678" },
  { key: "linkedin", start: 754, dur: 12, value: "linkedin.com/in/alexmartin" },
  { key: "resume", start: 768, dur: 8, value: "Alex_Martin_Northwind.pdf" },
  {
    key: "why",
    start: 778,
    dur: 30,
    value:
      "I've spent three years shipping retrieval systems in production. Northwind's work on search ranking is exactly where I want to go deeper.",
  },
];
