"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * The goose walks down the page as you scroll. Webbed footprints are stamped behind it
 * along a trail in the side margins; at each section boundary the trail crosses to the
 * other side. The waddle is driven by distance walked, so each lean lands on a print.
 * New prints squash in with a small mud splash; older prints fade as the trail ages.
 * Wide screens only (the margins need room); reduced motion gets the full trail, still,
 * with no goose. Keyframes: `gt-*` in goosejobs-hero.css.
 */
const MIN_WIDTH = 1280;
const CONTENT = 1152; // max-w-6xl
const STEP = 40; // distance between footprints along the trail (one step)
const SPREAD = 10; // half the distance between the left and right feet
const TOE_OUT = 12; // degrees each foot turns outward
const CROSS = 120; // half height of a crossing curve
const LAG = 16; // a print lands this far behind the goose's centre
const SPLASHES = 4; // pooled splash effects

type Pt = { x: number; y: number; len: number };
type Foot = {
  x: number;
  y: number;
  angle: number;
  len: number;
  side: number;
  scale: number;
  flecks: { x: number; y: number; r: number }[];
};

/** small deterministic PRNG so the trail looks hand-made but never changes between renders */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTrail(width: number, tops: number[], height: number) {
  const gutter = (width - CONTENT) / 2;
  const L = gutter / 2;
  const R = width - gutter / 2;
  // control points of a chain of straight runs and S-shaped crossings
  const segs: ((t: number) => { x: number; y: number })[] = [];
  let side = 1; // start on the right
  let y = (tops[0] ?? 0) + 60;
  const xOf = (s: number) => (s > 0 ? R : L);
  const boundaries = tops.slice(1);
  for (const b of boundaries) {
    const y0 = y;
    const y1 = Math.max(y0, b - CROSS);
    const x = xOf(side);
    segs.push((t) => ({ x, y: y0 + (y1 - y0) * t }));
    const xa = x;
    const xb = xOf(-side);
    const ya = y1;
    const yb = b + CROSS;
    segs.push((t) => {
      const e = t * t * (3 - 2 * t); // smoothstep across
      return { x: xa + (xb - xa) * e, y: ya + (yb - ya) * t };
    });
    side = -side;
    y = yb;
  }
  const yEnd = height - 80;
  const xLast = xOf(side);
  const yStart = y;
  segs.push((t) => ({ x: xLast, y: yStart + (yEnd - yStart) * t }));

  // sample densely, then measure length
  const pts: Pt[] = [];
  let len = 0;
  let prev: { x: number; y: number } | null = null;
  for (const seg of segs) {
    for (let i = 0; i <= 60; i++) {
      const p = seg(i / 60);
      if (prev) len += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push({ ...p, len });
      prev = p;
    }
  }

  // one footprint per step, alternating right/left of the line, toes turned out,
  // with a little hand-made wobble in placement, size and angle
  const feet: Foot[] = [];
  let k = 0;
  for (let d = STEP; d < len; d += STEP, k++) {
    const r = rng(k * 7919 + 17);
    const a = at(pts, d);
    const b = at(pts, Math.min(len, d + 4));
    const dir = Math.atan2(b.y - a.y, b.x - a.x);
    const s = k % 2 ? -1 : 1; // +1 = right foot
    const off = SPREAD + (r() - 0.5) * 3;
    const flecks = Array.from({ length: Math.floor(r() * 3.2) }, () => {
      const ang = r() * Math.PI * 2;
      const dist = 15 + r() * 9;
      return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist * 0.8, r: 0.7 + r() * 1.1 };
    });
    feet.push({
      x: a.x - Math.sin(dir) * off * s,
      y: a.y + Math.cos(dir) * off * s,
      angle: (dir * 180) / Math.PI + 90 + s * TOE_OUT + (r() - 0.5) * 9,
      len: d,
      side: s,
      scale: 0.86 + r() * 0.16,
      flecks,
    });
  }
  return { pts, feet, len };
}

/** point on the sampled trail at a given length */
function at(pts: Pt[], d: number) {
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (pts[m].len < d) lo = m + 1;
    else hi = m;
  }
  const b = pts[lo];
  const a = pts[Math.max(0, lo - 1)];
  const span = b.len - a.len || 1;
  const t = Math.min(1, Math.max(0, (d - a.len) / span));
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** trail length at which the trail reaches a given y (the trail only goes down) */
function lenAtY(pts: Pt[], y: number) {
  if (y <= pts[0].y) return 0;
  const last = pts[pts.length - 1];
  if (y >= last.y) return last.len;
  let lo = 0;
  let hi = pts.length - 1;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (pts[m].y < y) lo = m + 1;
    else hi = m;
  }
  const b = pts[lo];
  const a = pts[Math.max(0, lo - 1)];
  const t = b.y === a.y ? 1 : (y - a.y) / (b.y - a.y);
  return a.len + (b.len - a.len) * t;
}

/* ---------- the footprint ---------- */

// Right foot, toes pointing up (-y). Three toes from a narrow heel: the inner toe (-x)
// is shorter, the middle one longest, the outer one splays wide.
const TOE_BASE = { x: 0.2, y: 7 };
const TOE_TIPS = [
  { x: -11.4, y: -10.2 },
  { x: 1, y: -15.6 },
  { x: 12.9, y: -7.2 },
];
// the web: concave scallops between the toe tips, as real goose prints show
const WEB =
  "M0 16.6 C-4.6 16.6 -7 12.8 -7.6 9 L-13 -8.2 Q-14.6 -12.3 -10.9 -11.9 Q-5.6 -4.4 -0.9 -14.6 " +
  "Q1 -18.4 2.9 -14.5 Q7.6 -3.3 12.3 -9.4 Q16 -10.1 14.4 -6.1 L7.4 9 C6.8 12.8 4.6 16.6 0 16.6 Z";

function toePads() {
  return TOE_TIPS.flatMap((tip, i) => {
    const dx = tip.x - TOE_BASE.x;
    const dy = tip.y - TOE_BASE.y;
    const len = Math.hypot(dx, dy);
    const rot = (Math.atan2(dy, dx) * 180) / Math.PI;
    // three knuckle pads per toe, smaller toward the tip
    return [0.34, 0.62, 0.86].map((f, j) => ({
      key: `${i}-${j}`,
      cx: TOE_BASE.x + dx * f,
      cy: TOE_BASE.y + dy * f,
      rx: len * (j === 2 ? 0.12 : 0.15),
      ry: 2.5 - j * 0.35,
      rot,
    }));
  });
}
const PADS = toePads();
const CLAWS = TOE_TIPS.map((tip) => {
  const dx = tip.x - TOE_BASE.x;
  const dy = tip.y - TOE_BASE.y;
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  return `M${(tip.x + ux * 0.6).toFixed(2)} ${(tip.y + uy * 0.6).toFixed(2)} L${(tip.x + ux * 3.6).toFixed(2)} ${(tip.y + uy * 3.6).toFixed(2)}`;
}).join(" ");

/** shared definition, drawn once and reused by every print with <use> */
const FootDef = () => (
  <g id="gt-foot">
    <path d={WEB} fill="var(--color-gj-accent, #b5641a)" fillOpacity={0.42} stroke="var(--color-gj-accent, #b5641a)" strokeOpacity={0.7} strokeWidth={1} strokeLinejoin="round" />
    <g fill="var(--color-gj-accent, #b5641a)">
      {PADS.map((p) => (
        <ellipse key={p.key} cx={p.cx} cy={p.cy} rx={p.rx} ry={p.ry} transform={`rotate(${p.rot} ${p.cx} ${p.cy})`} />
      ))}
      <ellipse cx={0.2} cy={9.4} rx={2.7} ry={3.3} />
    </g>
    <path d={CLAWS} stroke="var(--color-gj-ink, #1a1712)" strokeOpacity={0.7} strokeWidth={1.5} strokeLinecap="round" fill="none" />
  </g>
);

// splash: mud flicks thrown mostly forward and to the sides of the stamping foot
const DROPS = [
  { dx: -17, dy: -7, r: 1.6 },
  { dx: 15, dy: -10, r: 1.3 },
  { dx: -9, dy: -19, r: 1.1 },
  { dx: 10, dy: -20, r: 1.4 },
  { dx: -19, dy: 6, r: 1 },
  { dx: 18, dy: 5, r: 1.1 },
];

/* ---------- component ---------- */

export function GooseTrail({ children }: { children: ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const goose = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const feetRef = useRef<SVGGElement>(null);
  const splashRef = useRef<SVGGElement>(null);
  const [trail, setTrail] = useState<ReturnType<typeof buildTrail> | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [reduced, setReduced] = useState(false);

  // build the trail from the section positions; rebuild on resize
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(m.matches);
    const build = () => {
      const w = el.clientWidth;
      const h = el.offsetHeight;
      if (window.innerWidth < MIN_WIDTH) {
        setTrail(null);
        return;
      }
      const tops = Array.from(el.querySelectorAll<HTMLElement>(":scope > section")).map((s) => s.offsetTop);
      setSize({ w, h });
      setTrail(buildTrail(w, tops, h));
    };
    build();
    const ro = new ResizeObserver(build);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // walk the goose with the scroll
  useEffect(() => {
    if (!trail || reduced) return;
    const el = wrap.current!;
    let shown = 0;
    let raf = 0;
    let lastX = 0;
    let facing = 1;
    let motion = 0; // 0 = standing, 1 = full waddle (eased, so it never snaps)
    let idleSince = performance.now();
    let splashNext = 0;
    const prints = Array.from(feetRef.current?.children ?? []) as SVGGElement[];
    const inner = prints.map((g) => g.firstElementChild as SVGGElement);
    const on = new Array<boolean>(prints.length).fill(false);
    const shownOpacity = new Array<string>(prints.length).fill("0");
    const splashes = Array.from(splashRef.current?.children ?? []) as SVGGElement[];

    const splashAt = (f: Foot) => {
      const s = splashes[splashNext];
      splashNext = (splashNext + 1) % splashes.length;
      if (!s) return;
      s.setAttribute("transform", `translate(${f.x} ${f.y}) rotate(${f.angle})`);
      s.classList.remove("go");
      void s.getBoundingClientRect(); // restart the animation
      s.classList.add("go");
    };

    const tick = () => {
      const now = performance.now();
      const top = el.getBoundingClientRect().top;
      const target = lenAtY(trail.pts, window.innerHeight * 0.55 - top);
      const before = shown;
      shown += (target - shown) * 0.12;
      if (Math.abs(target - shown) < 0.5) shown = target;
      const speed = Math.abs(shown - before);
      motion += (Math.min(1, speed / 2.2) - motion) * 0.14;
      if (motion > 0.08) idleSince = now;

      const p = at(trail.pts, shown);
      if (Math.abs(p.x - lastX) > 0.6) facing = p.x > lastX ? 1 : -1;
      lastX = p.x;

      // gait: one full waddle cycle per two steps, tied to distance walked
      const phase = (shown / STEP) * Math.PI;
      const sway = Math.sin(phase);
      const lift = Math.abs(sway) * 7 * motion;
      const contact = Math.pow(1 - Math.abs(sway), 6) * motion; // 1 at the moment a foot lands
      const idleLook = now - idleSince > 1400 ? Math.sin((now - idleSince) / 520) * 6 : 0;
      const tilt = sway * 11 * motion + idleLook;
      const sx = 1 + contact * 0.07;
      const sy = 1 - contact * 0.08;

      if (goose.current) {
        goose.current.style.transform = `translate(${p.x - 28}px, ${p.y - 34}px)`;
        goose.current.style.opacity = shown > 4 ? "1" : "0";
      }
      if (body.current) {
        body.current.style.transform = `translateY(${-lift}px) scale(${facing * sx}, ${sy}) rotate(${tilt}deg)`;
      }
      if (shadow.current) {
        const k = 1 - lift / 22;
        shadow.current.style.transform = `translateX(-50%) scale(${k}, ${k})`;
        shadow.current.style.opacity = String(0.55 + 0.45 * k);
      }
      if (bubble.current) {
        const end = shown > trail.len - 30;
        bubble.current.style.transform = `translate(${p.x + (p.x > el.clientWidth / 2 ? -150 : 34)}px, ${p.y - 70}px) scale(${end ? 1 : 0.6})`;
        bubble.current.style.opacity = end ? "1" : "0";
      }

      // stamp new prints, age old ones, lift prints the goose walks back over
      let stampedNow = 0;
      let newest = -1;
      for (let i = 0; i < prints.length; i++) {
        const f = trail.feet[i];
        const isOn = f.len < shown - LAG;
        if (isOn !== on[i]) {
          on[i] = isOn;
          if (isOn) {
            inner[i].classList.add("on");
            stampedNow++;
            newest = i;
          } else {
            inner[i].classList.remove("on");
          }
        }
        let op = "0";
        if (isOn) {
          const age = shown - f.len;
          op = (Math.round(Math.max(0.32, 0.95 - age / 2400) * 20) / 20).toFixed(2);
        }
        if (op !== shownOpacity[i]) {
          shownOpacity[i] = op;
          prints[i].style.opacity = op;
        }
      }
      // splash only for a walking pace; a fling of the scrollbar just lays the trail
      if (newest >= 0 && stampedNow <= 2 && shown > before) splashAt(trail.feet[newest]);

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [trail, reduced]);

  return (
    <div ref={wrap} className="relative">
      {children}
      {trail && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          <svg width={size.w} height={size.h} className="absolute inset-0">
            <defs>
              <FootDef />
            </defs>
            <g ref={feetRef}>
              {trail.feet.map((f, i) => (
                <g
                  key={i}
                  transform={`translate(${f.x} ${f.y}) rotate(${f.angle}) scale(${f.side * f.scale} ${f.scale})`}
                  style={{ opacity: reduced ? 0.5 : 0, transition: "opacity 240ms ease-out" }}
                >
                  <g className="gt-print">
                    <use href="#gt-foot" />
                    {f.flecks.map((d, j) => (
                      <circle key={j} cx={d.x} cy={d.y} r={d.r} fill="var(--color-gj-accent, #b5641a)" opacity={0.45} />
                    ))}
                  </g>
                </g>
              ))}
            </g>
            {!reduced && (
              <g ref={splashRef}>
                {Array.from({ length: SPLASHES }, (_, i) => (
                  <g key={i} className="gt-splash">
                    <ellipse className="gt-ring" cx={0} cy={2} rx={15} ry={11} fill="none" stroke="var(--color-gj-accent, #b5641a)" strokeWidth={1.4} />
                    {DROPS.map((d, j) => (
                      <circle
                        key={j}
                        className="gt-drop"
                        cx={0}
                        cy={0}
                        r={d.r}
                        fill="var(--color-gj-accent, #b5641a)"
                        style={{ "--dx": `${d.dx}px`, "--dy": `${d.dy}px` } as CSSProperties}
                      />
                    ))}
                  </g>
                ))}
              </g>
            )}
          </svg>
          {!reduced && (
            <div ref={goose} className="absolute left-0 top-0 will-change-transform" style={{ opacity: 0, transition: "opacity 200ms" }}>
              <div
                ref={shadow}
                className="absolute left-1/2 top-[56px] h-3 w-12 rounded-[50%] bg-[rgb(26_23_18_/_0.22)] blur-[1.5px]"
                style={{ transform: "translateX(-50%)" }}
              />
              <div ref={body} className="relative origin-bottom will-change-transform">
                <div className="size-14 overflow-hidden rounded-full border-[3px] border-gj-ink bg-goose-teal shadow-[3px_4px_0_var(--color-gj-ink)]">
                  <img src="/goose-head.png" alt="" width={56} height={56} className="size-full" />
                </div>
              </div>
            </div>
          )}
          {!reduced && (
            <div
              ref={bubble}
              className="absolute left-0 top-0 origin-bottom -rotate-3 whitespace-nowrap rounded-lg border-2 border-gj-ink bg-white px-3 py-1 font-display text-[15px] font-bold text-gj-ink shadow-[2px_3px_0_var(--color-gj-ink)] transition-[opacity,scale] duration-300"
              style={{ opacity: 0 }}
            >
              Your turn!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
