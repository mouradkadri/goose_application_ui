// ─────────────────────────────────────────────────────────────
// Fixed layout. Every view is absolutely positioned from these
// numbers, so the cursor targets below always land on the UI.
// If you move a button, move its target here too.
// ─────────────────────────────────────────────────────────────

export const W = 1920;
export const H = 1080;

/** Browser window on the canvas */
export const WIN = { x: 150, y: 56, w: 1620, h: 904 };
export const CHROME_H = 52;
export const SIDEBAR_W = 240;

/** Viewport of the embed variant = the browser window itself */
export const EMBED_VIEW = { w: WIN.w, h: WIN.h };

/** In-app content area (right of the sidebar) */
export const CONTENT_W = WIN.w - SIDEBAR_W; // 1380
export const CONTENT_H = WIN.h - CHROME_H; // 852
export const PAD = 44;

/** Animated logo in the sidebar header (sidebar-local coords) */
export const SB_LOGO = { x: 16, y: 8, h: 62 };

/** Canvas origin of the in-app content area */
export const APP = { x: WIN.x + SIDEBAR_W, y: WIN.y + CHROME_H };
/** Canvas origin of a full-width page (external ATS site) */
export const PAGE = { x: WIN.x, y: WIN.y + CHROME_H };

// ── Matches view ────────────────────────────────────────────
export const M = { cardX: PAD, cardY: 188, cardW: 868, cardH: 104, gap: 14, sideX: 936, sideW: 400 };

// ── Job / company intel view ────────────────────────────────
export const J = {
  tailorBtn: { x: 922, y: 40, w: 176, h: 48 },
  applyBtn: { x: 1110, y: 40, w: 226, h: 48 },
  tilesY: 184,
  tileW: 392,
  tileH: 140,
  matchCard: { x: PAD, y: 496, w: 800, h: 320 },
  chat: { x: 868, y: 184, w: 468, h: 632 },
  // inside chat panel
  input: { x: 16, y: 560, w: 436, h: 56 },
};

// ── Resume view ─────────────────────────────────────────────
export const R = {
  paper: { x: PAD, y: 124, w: 760, h: 692 },
  panel: { x: 828, y: 124, w: 508, h: 692 },
  applyBtn: { x: 28, y: 616, w: 452, h: 52 }, // inside panel
};

// ── External ATS page ───────────────────────────────────────
export const A = {
  card: { x: 96, y: 88, w: 820, h: 700 },
  ext: { x: 1150, y: 84, w: 420, h: 468 },
  extBtn: { x: 24, y: 394, w: 372, h: 50 }, // inside ext panel
  submit: { x: 36, y: 614, w: 230, h: 50 }, // inside card
};

// ── Tracker view ────────────────────────────────────────────
export const K = { colY: 124, colW: 311, colH: 692, gap: 16, cardH: 92, cardGap: 10 };

// ── Cursor targets (canvas coordinates) ─────────────────────
const center = (o: { x: number; y: number }, r: { x: number; y: number; w: number; h: number }, dx = 0, dy = 0) => ({
  x: o.x + r.x + r.w / 2 + dx,
  y: o.y + r.y + r.h / 2 + dy,
});

export const TARGET = {
  start: { x: 1520, y: 900 },
  jobCard: { x: APP.x + M.cardX + 590, y: APP.y + M.cardY + 50 },
  chatInput: { x: APP.x + J.chat.x + J.input.x + 170, y: APP.y + J.chat.y + J.input.y + J.input.h / 2 },
  chatSend: { x: APP.x + J.chat.x + J.input.x + J.input.w - 28, y: APP.y + J.chat.y + J.input.y + J.input.h / 2 },
  tailor: center(APP, J.tailorBtn, 10, 2),
  resumeRest: { x: APP.x + R.panel.x + 300, y: APP.y + R.panel.y + 420 },
  resumeApply: center({ x: APP.x + R.panel.x, y: APP.y + R.panel.y }, R.applyBtn, 40, 2),
  autofill: center({ x: PAGE.x + A.ext.x, y: PAGE.y + A.ext.y }, A.extBtn, 30, 2),
  submit: center({ x: PAGE.x + A.card.x, y: PAGE.y + A.card.y }, A.submit, 20, 2),
  rest: { x: 1180, y: 690 },
  chatAside: { x: APP.x + J.chat.x + J.input.x + 300, y: APP.y + J.chat.y + J.input.y - 96 },
};
