/**
 * The goose glove from the product demo (app/remotion/goosejobs/components/Cursor.tsx), as a plain
 * SVG so landing sections can use it without loading Remotion. Keep the shapes in sync with that file.
 * The fingertip is the hotspot: it sits at the parent's (0,0).
 */

const VB = { w: 64, h: 80 };
export const GLOVE_TIP = { x: 22.5, y: 3.4 }; // viewBox units

const INK = "#141411";
const ACCENT = "#DA7F4B";
const GLOVE = "#FFFDF8";
const GLOVE_SHADE = "#EFE6D6";

const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;

// back → front
const SHAPES: { d: string; fill: string; shade: string }[] = [
  { d: "M15 63 Q15 58.5 19.5 58 L43 56.5 Q48 56.3 48.4 61 L49 70.5 Q49.3 75.5 44.5 75.8 L20 77 Q15.2 77.2 15 72 Z", fill: ACCENT, shade: "#B9653A" },
  { d: "M12 37 C12 30 17 26.5 23 26.5 L42 26.5 C50 26.5 54 31 54 38 L54 48 C54 56 48 61 40 61 L24 61 C16 61 12 55 12 48 Z", fill: GLOVE, shade: GLOVE_SHADE },
  { d: "M15 44 C6.5 43.5 3 37 6 32.5 C9 28.5 15.5 30.5 20 35 L19 44 Z", fill: GLOVE, shade: GLOVE_SHADE },
  { d: rr(28, 27.5, 27.5, 10.5, 5.25), fill: GLOVE, shade: GLOVE_SHADE },
  { d: rr(28, 38, 27, 10.5, 5.25), fill: GLOVE, shade: GLOVE_SHADE },
  { d: rr(28, 48.5, 25, 10.5, 5.25), fill: GLOVE, shade: GLOVE_SHADE },
  { d: rr(16, 2.5, 13, 37, 6.5), fill: GLOVE, shade: GLOVE_SHADE },
];

export function GloveSvg({ height = 58, idPrefix = "gj-lglove" }: { height?: number; idPrefix?: string }) {
  const k = height / VB.h;
  return (
    <svg
      width={VB.w * k}
      height={height}
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      aria-hidden
      style={{ position: "absolute", left: -GLOVE_TIP.x * k, top: -GLOVE_TIP.y * k, overflow: "visible" }}
    >
      <defs>
        {SHAPES.map((s, i) => (
          <clipPath key={i} id={`${idPrefix}-${i}`}>
            <path d={s.d} />
          </clipPath>
        ))}
      </defs>
      {SHAPES.map((s, i) => (
        <g key={i}>
          <g clipPath={`url(#${idPrefix}-${i})`}>
            <path d={s.d} fill={s.shade} />
            <path d={s.d} fill={s.fill} transform="translate(-1.8 -2.4)" />
          </g>
          <path d={s.d} fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        </g>
      ))}
      <path d="M19.5 30.5 q3 1.2 6 0" fill="none" stroke={INK} strokeWidth={1.7} strokeLinecap="round" opacity={0.5} />
      <path d="M21.5 62 l0.5 10 M27.5 61.6 l0.5 10.2" fill="none" stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.35} />
    </svg>
  );
}

/** The demo's click burst: an accent ring plus 8 alternating ink/accent rays, centred on (0,0). */
export function ClickBurst() {
  return (
    <svg width="1" height="1" aria-hidden style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g data-burst="ring" style={{ opacity: 0 }}>
        <circle cx="0" cy="0" r="26" fill="none" stroke={ACCENT} strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </g>
      <g data-burst="rays" style={{ opacity: 0 }}>
        {Array.from({ length: 8 }, (_, k) => {
          const a = ((k * 45 + 22.5) * Math.PI) / 180;
          return (
            <line
              key={k}
              x1={Math.cos(a) * 14}
              y1={Math.sin(a) * 14}
              x2={Math.cos(a) * 25}
              y2={Math.sin(a) * 25}
              stroke={k % 2 ? ACCENT : INK}
              strokeWidth="3.4"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </g>
    </svg>
  );
}
