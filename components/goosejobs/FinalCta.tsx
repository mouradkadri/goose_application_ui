import { StartSearchForm } from "./StartSearchForm";
import { GooseHead } from "@/components/goosejobs/GooseHead";

/**
 * Closing band on sage (a wave seam above it, in app/page.tsx).
 * Background: a field-guide map. Faint contour lines (hills in the corners) and a trail of goose
 * footprints that crosses the band under the form and walks up to the goose perched on the
 * search button; toes point the way it walks and the prints get clearer toward the goose. All of it is static SVG computed here (server-rendered, no motion, no client
 * JS), drawn in ink at low opacity so it never competes with the text.
 */

/* ---------- contour lines ---------- */

// small deterministic PRNG: the map looks hand-drawn but is identical on every render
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

/** nested wobbly rings around a peak, like a hill on a topographic map */
function hill(cx: number, cy: number, rings: number, step: number, seed: number) {
  const r = rng(seed);
  const p1 = r() * 6.28;
  const p2 = r() * 6.28;
  const p3 = r() * 6.28;
  const paths: string[] = [];
  for (let k = 1; k <= rings; k++) {
    const R = k * step;
    const pts: string[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      // the wobble grows with the ring, so inner rings are rounder (as on real maps)
      const w = 1 + (0.1 + k * 0.012) * Math.sin(3 * t + p1) + 0.05 * Math.sin(5 * t + p2 + k * 0.3) + 0.03 * Math.sin(2 * t + p3);
      pts.push(`${(cx + Math.cos(t) * R * w * 1.25).toFixed(1)} ${(cy + Math.sin(t) * R * w).toFixed(1)}`);
    }
    paths.push(`M${pts.join("L")}Z`);
  }
  return paths;
}

const CONTOURS = [...hill(80, 40, 9, 34, 7), ...hill(1390, 610, 8, 36, 19), ...hill(1250, -30, 4, 30, 31)];

/* ---------- footprint trail ---------- */

// Coordinates are px from the form's top-right corner (the goose sits there, above the button),
// so the trail ends at the goose whatever the form's width. It enters from the left, runs under
// the form, then climbs the right side up to the goose.
type P = [number, number];
type Seg = [P, P, P, P];
const TRAIL: Seg[] = [
  [[-1500, 128], [-1150, 98], [-820, 150], [-520, 122]],
  [[-520, 122], [-260, 98], [-40, 146], [44, 96]],
  [[44, 96], [96, 56], [64, -26], [-30, -16]],
];

const bez = ([a, b, c, d]: Seg, t: number): P => {
  const u = 1 - t;
  return [
    u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
    u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
  ];
};

/** one print every 30px along the trail, alternating feet, toes pointing the way it walks */
function prints() {
  const STEP = 30;
  const pts: P[] = [];
  for (const seg of TRAIL) for (let i = 0; i < 200; i++) pts.push(bez(seg, i / 200));
  pts.push(TRAIL[TRAIL.length - 1][3]);
  const jitter = rng(11);
  const out: { x: number; y: number; a: number; side: number; s: number; o: number }[] = [];
  let acc = 0;
  let k = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    acc += Math.hypot(x1 - x0, y1 - y0);
    if (acc < STEP) continue;
    acc = 0;
    const dir = Math.atan2(y1 - y0, x1 - x0);
    const side = k++ % 2 ? -1 : 1;
    out.push({
      x: x1 - Math.sin(dir) * 6 * side,
      y: y1 + Math.cos(dir) * 6 * side,
      // +90: the drawn foot has its toes up, so this turns the toes to face the direction of travel
      // (toward the goose); feet splay a little outward, plus a few degrees of hand-made wobble
      a: (dir * 180) / Math.PI + 90 + side * 7 + (jitter() - 0.5) * 8,
      side,
      s: 1.12 + (jitter() - 0.5) * 0.12,
      o: 0,
    });
  }
  const res = out.slice(0, -1); // the last step is where the goose stands
  // older prints have faded: the trail gets clearer as it nears the goose
  res.forEach((p, i) => (p.o = 0.14 + 0.24 * (i / Math.max(1, res.length - 1))));
  return res;
}

const PRINTS = prints();
// A goose foot drawn toes up (-y), heel at (0, 5.5), about 17px tall once scaled: three toes with
// claw tips, the web between them dipping in a curve at its edge, and a small heel pad.
const WEB = "M0 5.2C-1.8 2.6-3.9-1.2-5.2-4.4Q-2.8-2.9-0.1-3.4Q0.1-5.4 0.3-7Q0.6-5.3 0.7-3.3Q3.2-3.1 5.7-3.7C4.3-0.8 2 2.6 0 5.2Z";
const TOES = "M0 5.2Q-2.4 0.4-5.2-4.4M0 5.2Q0.1-1 0.3-7M0 5.2Q2.6 0.6 5.7-3.7";
const CLAWS = "M-5.2-4.4L-6.1-6.2M0.3-7L0.4-9M5.7-3.7L6.8-5.4";
function Foot({ x, y, a, side, s, o }: { x: number; y: number; a: number; side: number; s: number; o: number }) {
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)}) scale(${(side * s).toFixed(2)} ${s.toFixed(2)})`} opacity={o.toFixed(2)}>
      <path d={WEB} fillOpacity={0.5} />
      <path d={TOES} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      <path d={CLAWS} fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round" />
      <ellipse cx={0} cy={5.3} rx={1.9} ry={1.5} />
    </g>
  );
}

export function FinalCta() {
  return (
    <section id="start" className="relative overflow-hidden bg-goose-teal">
      {/* the map: contour lines across the band */}
      <svg aria-hidden viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full">
        <g fill="none" stroke="var(--color-gj-ink)" strokeOpacity={0.1} strokeWidth={1.25}>
          {CONTOURS.map((d, i) => (
            <path key={i} d={d} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      </svg>

      <div className="gj-container gj-section relative text-center">
        <h2 className="gj-h2">Start your job search free.</h2>
        <p className="mx-auto mt-5 max-w-lg text-[17px] leading-relaxed text-gj-ink/80 [text-wrap:balance]">
          Tell us the job you want, upload your resume, and get ranked matches in about 90 seconds.
        </p>

        <div className="relative mx-auto mt-24 max-w-3xl sm:mt-16 short:sm:mt-14">
          {/* the trail, anchored to the form's top-right corner where the goose stands (sm and up) */}
          <svg aria-hidden width="1" height="1" className="pointer-events-none absolute right-0 top-0 hidden overflow-visible sm:block">
            <g fill="currentColor" className="text-gj-ink">
              {PRINTS.map((p, i) => (
                <Foot key={i} {...p} />
              ))}
            </g>
          </svg>

          {/* the goose perches on the form and honks at the button */}
          <div aria-hidden className="pointer-events-none absolute -top-[50px] right-4 z-10 sm:-top-[40px] sm:right-12">
            <span className="absolute -left-[118px] -top-3 -rotate-6 whitespace-nowrap rounded-xl rounded-br-none border-2 border-gj-ink bg-white px-2.5 py-1 font-mono text-xs font-bold text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)]">
              honk! start here
            </span>
            {/* quacks while the search button is hovered or focused (CSS :has in goosejobs-hero.css) */}
            <GooseHead className="size-14 rotate-6 drop-shadow-[3px_4px_0_var(--color-gj-ink)] sm:size-[68px]" />
          </div>
          <div className="relative">
            <StartSearchForm />
          </div>
        </div>
      </div>
    </section>
  );
}
