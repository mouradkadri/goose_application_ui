import type React from "react";
import { Easing, interpolate, spring } from "remotion";
import type { CamKey, CursorMove, Pt } from "../timeline";
import { H, W, WIN } from "../geometry";

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  // human-like pointer: quick start, long gentle settle
  cursor: Easing.bezier(0.45, 0.02, 0.12, 1),
  camera: Easing.bezier(0.7, 0, 0.2, 1),
  linear: Easing.linear,
};

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** 0→1 between start and start+dur */
export const prog = (f: number, start: number, dur: number, easing = EASE.out) =>
  interpolate(f, [start, start + dur], [0, 1], { ...CLAMP, easing });

export const springIn = (f: number, start: number, fps = 30, damping = 20, stiffness = 170) =>
  spring({ frame: f - start, fps, config: { damping, stiffness, mass: 0.9 } });

/** opacity + rise */
export const fadeUp = (f: number, start: number, dur = 16, dist = 12): React.CSSProperties => {
  const p = prog(f, start, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * dist}px)` };
};

/** Crossfade for whole views: soft rise + blur in, blur out */
export const viewState = (f: number, enter: number, exit: number | null, dur = 14) => {
  const pin = prog(f, enter, dur);
  const pout = exit == null ? 0 : prog(f, exit, dur, EASE.inOut);
  const opacity = pin * (1 - pout);
  const y = (1 - pin) * 14 - pout * 8;
  const blur = (1 - pin) * 6 + pout * 5;
  return {
    visible: opacity > 0.002,
    style: {
      opacity,
      transform: `translateY(${y}px)`,
      filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
    } as React.CSSProperties,
  };
};

/** Text typed over a fixed duration */
export const typed = (text: string, f: number, start: number, dur: number) =>
  text.slice(0, Math.round(prog(f, start, dur, EASE.linear) * text.length));

export const countUp = (f: number, start: number, dur: number, from: number, to: number) =>
  Math.round(lerp(from, to, prog(f, start, dur, EASE.inOut)));

/** Button press synced with a click frame */
export const pressScale = (f: number, at: number) =>
  interpolate(f, [at - 4, at, at + 10], [1, 0.955, 1], { ...CLAMP, easing: EASE.inOut });

export const caretOn = (f: number) => Math.floor(f / 9) % 2 === 0;

// ── Cursor path: eased quadratic bézier arcs ────────────────
const bez = (a: Pt, b: Pt, t: number, arc: number): Pt => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const c = { x: (a.x + b.x) / 2 + (-dy / len) * len * arc, y: (a.y + b.y) / 2 + (dx / len) * len * arc };
  const u = 1 - t;
  return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y };
};

export const cursorAt = (f: number, start: Pt, moves: CursorMove[]): Pt => {
  let cur = start;
  for (const m of moves) {
    if (f >= m.at + m.dur) {
      cur = m.to;
      continue;
    }
    if (f <= m.at) return cur;
    const t = EASE.cursor(clamp01((f - m.at) / m.dur));
    return bez(cur, m.to, t, m.arc ?? 0.1);
  }
  return cur;
};

// ── Camera ──────────────────────────────────────────────────
export type View = { w: number; h: number };
const FULL_VIEW: View = { w: W, h: H };

export const cameraAt = (f: number, keys: CamKey[], view: View = FULL_VIEW) => {
  let s = keys[0].s;
  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      const t = EASE.camera(clamp01((f - a.f) / Math.max(1, b.f - a.f)));
      s = lerp(a.s, b.s, t);
      x = lerp(a.x, b.x, t);
      y = lerp(a.y, b.y, t);
      break;
    }
    if (f > b.f) {
      s = b.s;
      x = b.x;
      y = b.y;
    }
  }
  // keep the zoomed viewport inside the browser window
  const hw = view.w / 2 / s;
  const hh = view.h / 2 / s;
  const x1 = WIN.x + hw;
  const x2 = WIN.x + WIN.w - hw;
  const y1 = WIN.y + hh;
  const y2 = WIN.y + WIN.h - hh;
  x = Math.min(Math.max(x, Math.min(x1, x2)), Math.max(x1, x2));
  y = Math.min(Math.max(y, Math.min(y1, y2)), Math.max(y1, y2));
  return { s, x, y };
};

export const cameraTransform = (c: { s: number; x: number; y: number }, view: View = FULL_VIEW) =>
  `translate(${view.w / 2}px, ${view.h / 2}px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;
