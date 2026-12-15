import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C } from "../theme";
import { CAMERA, CLICKS, CURSOR_MOVES, CURSOR_START, CURSOR_VISIBLE, Pt } from "../timeline";
import { EASE, cameraAt, clamp01, cursorAt, prog } from "../lib/anim";
import { PhoneContext } from "../phone";

// ─────────────────────────────────────────────────────────────
// "Goose glove" cursor — the cartoon hand from the GooseJobs logo.
// Personality:
//   • pops in with a spin, waves goodbye at the end
//   • leans into its motion + squash/stretch with speed
//   • rubber-hose speed lines on fast moves
//   • overshoot wobble when it stops
//   • wind-up → squash → springy release on every click,
//     with a cartoon impact burst
//   • gentle idle bob while it waits
// ─────────────────────────────────────────────────────────────

const VB = { w: 64, h: 80 };
const TIP = { x: 22.5, y: 3.4 }; // fingertip = hotspot (viewBox units)
const HAND_H = 92; // on-screen height at zoom 1
const K = HAND_H / VB.h;
const BASE_TILT = -18;

const INK = C.ink;

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

// back → front
const SHAPES: { d: string; fill: string; shade: string }[] = [
  // cuff
  { d: "M15 63 Q15 58.5 19.5 58 L43 56.5 Q48 56.3 48.4 61 L49 70.5 Q49.3 75.5 44.5 75.8 L20 77 Q15.2 77.2 15 72 Z", fill: C.accent, shade: "#B9653A" },
  // palm
  { d: "M12 37 C12 30 17 26.5 23 26.5 L42 26.5 C50 26.5 54 31 54 38 L54 48 C54 56 48 61 40 61 L24 61 C16 61 12 55 12 48 Z", fill: C.glove, shade: C.gloveShade },
  // thumb
  { d: "M15 44 C6.5 43.5 3 37 6 32.5 C9 28.5 15.5 30.5 20 35 L19 44 Z", fill: C.glove, shade: C.gloveShade },
  // curled fingers
  { d: rr(28, 27.5, 27.5, 10.5, 5.25), fill: C.glove, shade: C.gloveShade },
  { d: rr(28, 38, 27, 10.5, 5.25), fill: C.glove, shade: C.gloveShade },
  { d: rr(28, 48.5, 25, 10.5, 5.25), fill: C.glove, shade: C.gloveShade },
  // pointing finger
  { d: rr(16, 2.5, 13, 37, 6.5), fill: C.glove, shade: C.gloveShade },
];

export const Glove: React.FC = () => (
  <svg width={VB.w * K} height={VB.h * K} viewBox={`0 0 ${VB.w} ${VB.h}`} style={{ position: "absolute", left: -TIP.x * K, top: -TIP.y * K, overflow: "visible" }}>
    <defs>
      {SHAPES.map((s, i) => (
        <clipPath key={i} id={`gj-glove-${i}`}>
          <path d={s.d} />
        </clipPath>
      ))}
    </defs>
    {SHAPES.map((s, i) => (
      <g key={i}>
        <g clipPath={`url(#gj-glove-${i})`}>
          <path d={s.d} fill={s.shade} />
          <path d={s.d} fill={s.fill} transform="translate(-1.8 -2.4)" />
        </g>
        <path d={s.d} fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      </g>
    ))}
    {/* knuckle crease + cuff seams */}
    <path d="M19.5 30.5 q3 1.2 6 0" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" opacity={0.5} />
    <path d="M21.5 62 l0.5 10 M27.5 61.6 l0.5 10.2" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.35} />
  </svg>
);

const pos = (fr: number) => cursorAt(fr, CURSOR_START, CURSOR_MOVES);

/** last finished move (for the stop wobble) + whether we're mid-move */
const moveInfo = (f: number) => {
  let from: Pt = CURSOR_START;
  let last: { end: number; dx: number } | null = null;
  let moving = false;
  for (const m of CURSOR_MOVES) {
    if (f >= m.at + m.dur) {
      last = { end: m.at + m.dur, dx: m.to.x - from.x };
      from = m.to;
    } else {
      moving = f > m.at;
      break;
    }
  }
  return { last, moving };
};

const rot2 = (x: number, y: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: x * Math.cos(a) - y * Math.sin(a), y: x * Math.sin(a) + y * Math.cos(a) };
};

export const Cursor: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < CURSOR_VISIBLE.in || f > CURSOR_VISIBLE.out + 14) return null;

  const p = pos(f);
  const back = pos(f - 4);
  const vx = (p.x - back.x) / 4;
  const vy = (p.y - back.y) / 4;
  const speed = Math.hypot(vx, vy);
  // phone framing has its own, steady camera: the cursor keeps one size there
  const counter = React.useContext(PhoneContext) ? 1 : 1 / Math.pow(cameraAt(f, CAMERA).s, 0.6);
  const { last, moving } = moveInfo(f);

  // ── entrance pop / goodbye wave ─────────────────────────────
  const enter = spring({ frame: f - CURSOR_VISIBLE.in, fps, config: { damping: 10, stiffness: 170, mass: 0.8 } });
  const enterSpin = (1 - enter) * 40;
  const waveStart = CURSOR_VISIBLE.out - 18;
  const wt = clamp01((f - waveStart) / 18);
  const wave = f >= waveStart && f <= CURSOR_VISIBLE.out ? Math.sin(wt * Math.PI * 4) * 16 * Math.sin(wt * Math.PI) : 0;
  const exit = prog(f, CURSOR_VISIBLE.out, 12, EASE.inOut);

  // ── motion personality ──────────────────────────────────────
  const lean = Math.max(-16, Math.min(16, vx * 0.42));
  const stretch = clamp01(speed / 30);
  let wobble = 0;
  if (last && !moving) {
    const dt = f - last.end;
    if (dt >= 0 && dt < 30) wobble = Math.sign(last.dx) * 7 * Math.sin(dt * 0.55) * Math.exp(-dt / 6);
  }
  const sinceStop = last ? f - last.end : f - CURSOR_VISIBLE.in;
  const idle = moving ? 0 : clamp01((sinceStop - 14) / 20);
  const bobY = Math.sin(f / 7) * 2.6 * idle;
  const bobR = Math.sin(f / 11) * 3 * idle;

  // ── click: wind-up → squash → springy release ───────────────
  let press = 1;
  let pressRot = 0;
  for (const c of CLICKS) {
    if (f < c - 8 || f > c + 24) continue;
    if (f < c) {
      const a = interpolate(f, [c - 8, c - 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.out });
      const pr = interpolate(f, [c - 3, c], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.inOut });
      press = 1 + 0.07 * a - 0.23 * pr;
      pressRot = -7 * a + 10 * pr;
    } else {
      const sp = spring({ frame: f - c, fps, config: { damping: 8, stiffness: 230, mass: 0.6 } });
      press = 0.84 + 0.16 * sp;
      pressRot = 3 * (1 - sp);
    }
  }

  const rot = BASE_TILT + lean + wobble + bobR + pressRot + wave + enterSpin;
  const sy = press * (1 + 0.07 * stretch);
  const sx = (1 - (press - 1) * 0.5) * (1 - 0.05 * stretch);
  const scale = counter * enter * (1 - exit);

  // ── speed lines (behind the hand) ───────────────────────────
  const lineAlpha = clamp01((speed - 6) / 12) * 0.6;
  const speedLines: React.ReactNode[] = [];
  if (lineAlpha > 0.01) {
    const ux = -vx / speed;
    const uy = -vy / speed;
    const nx = -uy;
    const ny = ux;
    const c = rot2((34 - TIP.x) * K * scale, (42 - TIP.y) * K * scale, rot);
    const hx = p.x + c.x;
    const hy = p.y + c.y;
    [-1, 0, 1].forEach((i) => {
      const L = Math.min(52, speed * 2.1) * counter * (i === 0 ? 1 : 0.65);
      const sx0 = hx + ux * 30 * counter + nx * i * 15 * counter;
      const sy0 = hy + uy * 30 * counter + ny * i * 15 * counter;
      speedLines.push(
        <line key={i} x1={sx0} y1={sy0} x2={sx0 + ux * L} y2={sy0 + uy * L} stroke={INK} strokeWidth={3.2 * counter} strokeLinecap="round" opacity={lineAlpha} />,
      );
    });
  }

  // ── click impact bursts ─────────────────────────────────────
  const bursts: React.ReactNode[] = [];
  for (const c of CLICKS) {
    if (f < c || f > c + 22) continue;
    const t = prog(f, c, 20, EASE.out);
    const fade = 1 - prog(f, c + 6, 14, EASE.inOut);
    const r = (8 + 46 * t) * counter;
    bursts.push(<circle key={`r${c}`} cx={p.x} cy={p.y} r={r} fill="none" stroke={C.accent} strokeWidth={4 * (1 - t) * counter} opacity={fade} />);
    for (let k = 0; k < 8; k++) {
      const a = ((k * 45 + 22.5) * Math.PI) / 180;
      const r1 = (14 + 30 * t) * counter;
      const r2 = r1 + (20 * (1 - t) + 4) * counter;
      bursts.push(
        <line
          key={`b${c}-${k}`}
          x1={p.x + Math.cos(a) * r1}
          y1={p.y + Math.sin(a) * r1}
          x2={p.x + Math.cos(a) * r2}
          y2={p.y + Math.sin(a) * r2}
          stroke={k % 2 ? C.accent : INK}
          strokeWidth={(4.6 * (1 - t) + 1.2) * counter}
          strokeLinecap="round"
          opacity={fade}
        />,
      );
    }
  }

  return (
    <>
      <svg width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", zIndex: 49 }}>
        {speedLines}
        {bursts}
      </svg>
      <div
        style={{
          position: "absolute",
          left: p.x,
          top: p.y + bobY,
          width: 0,
          height: 0,
          zIndex: 50,
          filter: "drop-shadow(4px 6px 0 rgba(20,20,17,0.14)) drop-shadow(0 10px 14px rgba(20,20,17,0.16))",
        }}
      >
        <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `scale(${scale}) rotate(${rot}deg) scale(${sx}, ${sy})` }}>
          <Glove />
        </div>
      </div>
    </>
  );
};
