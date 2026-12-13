/**
 * Job-card streams beside the hero headline (1280px+ only). Each lane is as tall as the first screen.
 * Cards sit at three depths (near / mid / far: scale, tilt, opacity, a light blur on the far ones)
 * and drift slowly, the left lane down and the right lane up. The lanes fade out at the top so
 * nothing runs into the nav.
 * Left lane = Tunisia, right lane = remote: the two searches GooseJobs is built around.
 * Fictional companies, same as the demo. Pure CSS motion (gj-feed-* in goosejobs-hero.css);
 * reduced motion gets a still stack.
 */
export type FeedJob = { co: string; letter: string; color: string; title: string; place: string; score: number; via?: string };

// Only boards listed in components/goosejobs/boards.ts may be named here; Tunisian sources are not named (see boards.ts).
export const TUNISIA: FeedJob[] = [
  { co: "Olive Labs", letter: "O", color: "#0F766E", title: "Junior ML Engineer", place: "Tunis", score: 89 },
  { co: "Verde", letter: "V", color: "#15803D", title: "Full-stack Developer", place: "Tunis", score: 88 },
  { co: "Medina Soft", letter: "M", color: "#B45309", title: "Python Developer", place: "Sfax", score: 87 },
  { co: "Quanta Grid", letter: "Q", color: "#334155", title: "Junior Data Scientist", place: "Sousse", score: 84 },
  { co: "Carthage Cloud", letter: "C", color: "#0369A1", title: "Junior DevOps Engineer", place: "Tunis", score: 82 },
];

export const REMOTE: FeedJob[] = [
  { co: "Lumen Labs", letter: "L", color: "#D97706", title: "ML Engineer, LLM apps", place: "Remote", score: 90, via: "Remotive" },
  { co: "Parcel", letter: "P", color: "#C2352A", title: "Junior Full-stack Engineer", place: "Remote", score: 86, via: "Himalayas" },
  { co: "Northbeam", letter: "N", color: "#1D4ED8", title: "Data Engineer", place: "Berlin or remote", score: 85, via: "Arbeitnow" },
  { co: "Fieldnote", letter: "F", color: "#4D7C0F", title: "React Developer", place: "Remote", score: 83, via: "Remotive" },
  { co: "Halcyon", letter: "H", color: "#6D28D9", title: "MLOps Engineer", place: "Remote", score: 81, via: "Jobicy" },
];

export function ScoreRing({ value }: { value: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const strong = value >= 85;
  return (
    <span className="relative grid size-9 shrink-0 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" stroke={strong ? "#dcf3e4" : "#f6e7c8"} strokeWidth="3" />
        <circle cx="18" cy="18" r={r} fill="none" stroke={strong ? "#16a34a" : "#c27a12"} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${(value / 100) * c} ${c}`} />
      </svg>
      <span className="text-[11px] font-bold text-gj-ink">{value}</span>
    </span>
  );
}

// depth per slot: near cards are crisp and tilted, far ones small, faded and slightly blurred
const DEPTH = [
  { scale: 1, rotate: -2.5, x: 6, opacity: 1, blur: 0 },
  { scale: 0.86, rotate: 3, x: 34, opacity: 0.5, blur: 1.5 },
  { scale: 0.94, rotate: -1, x: -4, opacity: 0.8, blur: 0.5 },
  { scale: 0.84, rotate: 4, x: 22, opacity: 0.45, blur: 2 },
  { scale: 0.97, rotate: 2, x: 0, opacity: 0.92, blur: 0 },
];

export function JobCard({ j }: { j: FeedJob }) {
  return (
    <div className="rounded-2xl border border-gj-line bg-white/95 p-3 shadow-[0_1px_2px_rgba(40,30,20,0.06),0_10px_28px_-10px_rgba(40,30,20,0.22)]">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-[13px] font-bold text-white" style={{ background: j.color }}>
          {j.letter}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13.5px] font-semibold leading-snug text-gj-ink">{j.title}</span>
          <span className="mt-0.5 block text-[12px] text-gj-muted">
            {j.co} · {j.place}
          </span>
        </span>
        <ScoreRing value={j.score} />
      </div>
      <div className="mt-2.5 flex items-center gap-1.5 border-t border-gj-line pt-2 text-[11px] text-gj-muted">
        <span className="size-1.5 rounded-full bg-[#16a34a]" />
        {j.via ? (
          <>
            New on <span className="font-semibold text-gj-ink">{j.via}</span>
          </>
        ) : (
          "Posted today"
        )}
      </div>
    </div>
  );
}

/**
 * One column that moves as a whole (a vertical marquee): cards keep a fixed 36px gap,
 * whatever their height. The list is rendered twice and the track slides by exactly half
 * its height, so the loop has no seam.
 */
function Lane({ side, jobs }: { side: "left" | "right"; jobs: FeedJob[] }) {
  const copy = [...jobs, ...jobs];
  const mirror = side === "right" ? -1 : 1;
  return (
    <div
      className={`gj-feed-lane absolute inset-y-0 w-[296px] overflow-hidden px-6 2xl:w-[320px] ${side === "left" ? "left-0 2xl:left-9" : "right-0 2xl:right-9"}`}
    >
      <div className={`gj-feed-track ${side === "right" ? "gj-feed-track--up" : ""}`} style={{ animationDelay: side === "right" ? "-41s" : "0s" }}>
        {[0, 1].map((n) => (
          <div key={n} className="flex flex-col gap-9 pb-9">
            {copy.map((j, i) => {
              // the right lane uses the depth pattern shifted, so the two sides never mirror each other
              const d = DEPTH[(i + (side === "right" ? 2 : 0)) % DEPTH.length];
              return (
                <div
                  key={`${n}-${i}`}
                  style={{
                    transform: `translateX(${d.x * mirror}px) rotate(${d.rotate * mirror}deg) scale(${d.scale})`,
                    opacity: d.opacity,
                    filter: d.blur ? `blur(${d.blur}px)` : undefined,
                  }}
                >
                  <JobCard j={j} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function HeroSideCards() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 hidden h-full xl:block">
      <div className="relative h-full">
        <Lane side="left" jobs={TUNISIA} />
        <Lane side="right" jobs={REMOTE} />
      </div>
    </div>
  );
}
