// ─────────────────────────────────────────────────────────────
// Phone framing for the hero embed (screens < 640px).
// Same composition, same timeline: only the camera changes. Instead of showing the whole
// 1620×904 window shrunk to ~330px (text ≈ 5px), a portrait 600×840 frame looks at part of the
// window at 1.12× and follows the story: the desktop camera's close-ups when there is one,
// otherwise the cursor. Desktop never uses anything in this file.
// ─────────────────────────────────────────────────────────────
import React from "react";
import { A, APP, CHROME_H, K, M, PAGE, R, WIN } from "./geometry";
import { CAMERA, CURSOR_MOVES, CURSOR_START, EMBED, T } from "./timeline";
import { cameraAt, cursorAt } from "./lib/anim";

export const PHONE_VIEW = { w: 600, h: 840 };
const S = 1.12;
const HALF = { w: PHONE_VIEW.w / 2 / S, h: PHONE_VIEW.h / 2 / S };

/** where the phone camera wants to look at frame f (before smoothing) */
const focusAt = (f: number) => {
  // left edge of a column: the frame starts just before x and reads to the right
  const fromLeft = (x: number) => x + HALF.w - 14;
  // 1 · matches: titles and companies first; glide right to the scores just before the click
  const matches = { x: fromLeft(APP.x + M.cardX), y: APP.y + M.cardY + 150 };
  if (f < T.clickJob - 34 || f >= EMBED.resetAt - 6) return matches;
  // 3 · resume: the start of the lines being rewritten, then the panel's apply button
  if (f >= T.resumeIn && f < T.clickApply - 34) return { x: fromLeft(APP.x + R.paper.x), y: APP.y + R.paper.y + 330 };
  // 4 · autofill: the extension button first, then the form filling in (labels on screen)
  if (f >= T.clickAutofill + 6 && f < T.clickSubmit - 30) {
    const t = Math.min(1, Math.max(0, (f - T.clickAutofill) / (T.fillDone - T.clickAutofill)));
    return { x: fromLeft(PAGE.x + A.card.x), y: PAGE.y + A.card.y + 180 + t * 340 };
  }
  // 5 · tracker: the first columns, where the new card lands
  if (f >= T.trackerIn) return { x: fromLeft(APP.x + 30), y: APP.y + K.colY + 260 };
  // otherwise: the desktop camera's close-ups (chat panel), else the cursor
  const d = cameraAt(f, CAMERA, { w: WIN.w, h: WIN.h });
  if (d.s > 1.05) return { x: d.x, y: d.y };
  return cursorAt(f, CURSOR_START, CURSOR_MOVES);
};

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

export const phoneCamera = (f: number) => {
  // average over ±18 frames: the camera glides instead of snapping between focus points
  let x = 0;
  let y = 0;
  let n = 0;
  for (let k = -18; k <= 18; k += 3) {
    const p = focusAt(f + k);
    x += p.x;
    y += p.y;
    n++;
  }
  return {
    s: S,
    // stay inside the window, below its browser bar (the phone frame has no browser chrome)
    x: clamp(x / n, WIN.x + HALF.w, WIN.x + WIN.w - HALF.w),
    y: clamp(y / n, WIN.y + CHROME_H + HALF.h, WIN.y + WIN.h - HALF.h),
  };
};

/** true inside the phone-framed embed (the cursor reads it to size itself) */
export const PhoneContext = React.createContext(false);
