import { L } from './geometry'

export type Waypoint = {
  frame: number
  x: number
  y: number
  variant?: 'arrow' | 'hand'
  action?: 'click' | 'hover'
}

// All coordinates are absolute canvas (1280×800).
// AppWindow: x=120–1160, y=60–740. Content panel (right of sidebar): x=320–1160, y=104–740.
//
// Key layout measurements (computed once here):
//   Drop zone center:          L.dropZone.cx=640, L.dropZone.cy=370
//   Card 0 header center y:    ~204 (card top 162 + padding 16 + row center 26)
//   ScoreRing center x:        ~1092 (1160−16padding−52ring/2 = 1118? rounding to 1092)
//   "View company" btn center: ~(430, 323) — left+16+66, top of card+92+16+26+16+8+17
//   "Generate letter" btn ctr: ~(584, 323) — after View company + 10gap + 156/2
//   Parse skills right col:    x≈850, y≈265

export const WAYPOINTS: Waypoint[] = [
  // ── Upload (0–44): glide to drop zone, drop ──────────────────────────────
  { frame: 0,   x: 970,            y: 650 },                              // start inside window, bottom-right
  { frame: 10,  x: L.dropZone.cx, y: L.dropZone.cy },                    // glide to drop zone
  { frame: 22,  x: L.dropZone.cx, y: L.dropZone.cy },                    // hover
  { frame: 24,  x: L.dropZone.cx, y: L.dropZone.cy, action: 'click' },   // drop!
  { frame: 32,  x: 640,           y: 300 },                               // retreat upward

  // ── Parse (36–170): watch skills appear on the right panel ───────────────
  { frame: 48,  x: 850,           y: 265 },                               // right column where chips appear
  { frame: 90,  x: 870,           y: 300 },                               // settle among chips
  { frame: 125, x: 500,           y: 440 },                               // profile rows in right column

  // ── Matches (160–310): hover first card, expand, click "Generate letter" ─
  { frame: 170, x: 740,           y: 400 },                               // center as cards fade in
  { frame: 192, x: 760,           y: 204 },                               // first card header row
  { frame: 215, x: 1092,          y: 204 },                               // score ring on the right
  { frame: 228, x: 760,           y: 204, action: 'click' },              // click → triggers card expansion

  //   card fully expanded at ~frame 248 (expandStart=230, +18 frames)
  { frame: 248, x: 584,           y: 323, variant: 'hand' },              // "Generate letter" button
  { frame: 268, x: 584,           y: 323, variant: 'hand' },              // hover on button
  { frame: 283, x: 584,           y: 323, variant: 'hand', action: 'click' },  // click!

  // ── CoverLetter (295–425): watch letter type out ──────────────────────────
  { frame: 295, x: 630,           y: 355, variant: 'arrow' },             // switch to arrow, drifting toward editor
  { frame: 310, x: 680,           y: 390 },                               // settle in editor text area
  { frame: 355, x: 700,           y: 420 },                               // rests as text types
  { frame: 400, x: 680,           y: 400 },                               // subtle drift

  // ── Loop out (415–450) ────────────────────────────────────────────────────
  { frame: 420, x: 900,           y: 650 },                               // start exiting
  { frame: 440, x: 1180,          y: 740 },                               // off screen
  { frame: 450, x: 1180,          y: 740 },
]

// Resolve cursor state at a given frame via linear interpolation between waypoints.
export function cursorAt(frame: number) {
  const wps = WAYPOINTS
  let a = wps[0]
  let b = wps[wps.length - 1]
  for (let i = 0; i < wps.length - 1; i++) {
    if (frame >= wps[i].frame && frame <= wps[i + 1].frame) {
      a = wps[i]
      b = wps[i + 1]
      break
    }
  }
  if (frame <= wps[0].frame) { a = wps[0]; b = wps[0] }
  if (frame >= wps[wps.length - 1].frame) { a = b = wps[wps.length - 1] }

  const span = b.frame - a.frame
  const t = span === 0 ? 0 : (frame - a.frame) / span
  const x = a.x + (b.x - a.x) * t
  const y = a.y + (b.y - a.y) * t

  // Variant: take most recent waypoint that set it (default: arrow)
  let variant: 'arrow' | 'hand' = 'arrow'
  for (const w of wps) {
    if (w.frame <= frame && w.variant) variant = w.variant
  }

  // Click ripple: active within 8 frames of a click action
  let clickFrame: number | null = null
  for (const w of wps) {
    if (w.action === 'click' && Math.abs(frame - w.frame) <= 8) {
      clickFrame = w.frame
    }
  }

  return { x, y, variant, clickFrame }
}
