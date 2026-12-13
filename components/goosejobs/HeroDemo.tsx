"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { GooseJobsDemo } from "@/app/remotion/goosejobs/GooseJobsDemo";
import { CHAPTERS, EMBED, FPS, type Chapter } from "@/app/remotion/goosejobs/timeline";
import { fraunces } from "./fraunces";
import { OPEN_TOUR_EVENT } from "./tour";

const INPUT_PROPS = { variant: "embed" as const };
const ASPECT = EMBED.w / EMBED.h;
/** First painted frame: matches list already populated (also the reduced-motion poster). */
export const START_FRAME = 120;

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const chapterIndexAt = (frame: number) => {
  let i = 0;
  CHAPTERS.forEach((c, k) => {
    if (frame >= c.from) i = k;
  });
  return i;
};
const chapterProgress = (c: Chapter, frame: number) => Math.min(1, Math.max(0, (frame - c.from) / (c.to - c.from)));

// ── hooks ────────────────────────────────────────────────────
function usePlayerState(ref: RefObject<PlayerRef | null>, initial: number) {
  const [frame, setFrame] = useState(initial);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    p.addEventListener("frameupdate", onFrame);
    p.addEventListener("play", onPlay);
    p.addEventListener("pause", onPause);
    return () => {
      p.removeEventListener("frameupdate", onFrame);
      p.removeEventListener("play", onPlay);
      p.removeEventListener("pause", onPause);
    };
  }, [ref]);
  return { frame, playing };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduced;
}

// ── icons ────────────────────────────────────────────────────
const PlayIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.2-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z" />
  </svg>
);
const PauseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <rect x="6" y="4.5" width="4" height="15" rx="1.2" />
    <rect x="14" y="4.5" width="4" height="15" rx="1.2" />
  </svg>
);
const ExpandIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
  </svg>
);
const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

// ── chapter rail ─────────────────────────────────────────────
function ChapterRail({ frame, onSelect, tone = "light", className }: { frame: number; onSelect: (i: number) => void; tone?: "light" | "dark"; className?: string }) {
  const active = chapterIndexAt(frame);
  const scroller = useRef<HTMLDivElement>(null);
  const dark = tone === "dark";

  // mobile: keep the active chapter scrolled into view (horizontal only — never scrolls the page)
  useEffect(() => {
    const sc = scroller.current;
    const el = sc?.querySelector<HTMLElement>(`[data-i="${active}"]`);
    if (sc && el && sc.scrollWidth > sc.clientWidth) sc.scrollTo({ left: el.offsetLeft - 20, behavior: "smooth" });
  }, [active]);

  return (
    <div
      ref={scroller}
      role="tablist"
      aria-label="Demo chapters"
      className={cx("gj-no-scrollbar -mx-5 flex snap-x gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-5 sm:gap-3 sm:overflow-visible sm:px-0", className)}
    >
      {CHAPTERS.map((c, i) => {
        const isActive = i === active;
        const p = i < active ? 1 : i > active ? 0 : chapterProgress(c, frame);
        return (
          <button
            key={c.id}
            data-i={i}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(i)}
            className={cx(
              "w-[46%] min-w-[150px] shrink-0 snap-start rounded-xl border-2 px-3 pb-3 pt-3 text-left transition-[background-color,border-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto sm:min-w-0",
              dark
                ? isActive
                  ? "border-white/40 bg-white/10 text-white"
                  : "border-transparent text-white/60 hover:bg-white/5 hover:text-white"
                : isActive
                  ? "-translate-y-0.5 border-gj-ink bg-white text-gj-ink shadow-[3px_4px_0_var(--color-gj-ink)]"
                  : "border-transparent text-gj-muted hover:border-gj-line hover:bg-white/70 hover:text-gj-ink",
            )}
          >
            <div className={cx("h-1 overflow-hidden rounded-full", dark ? "bg-white/15" : "bg-gj-ink/10")}>
              <div className="h-full rounded-full bg-gj-accent" style={{ width: `${p * 100}%` }} />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className={cx("font-mono text-[11px]", dark ? "text-white/50" : "text-gj-muted")}>{c.n}</span>
              <span className="truncate text-sm font-semibold">{c.label}</span>
              {c.soon && (
                <span
                  className={cx(
                    "ml-auto shrink-0 rounded-full border px-1.5 py-px text-[9.5px] font-bold uppercase tracking-[0.08em]",
                    dark ? "border-white/25 text-white/60" : "border-gj-ink/20 text-gj-muted",
                  )}
                >
                  Soon
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function ChapterBlurb({ frame, tone = "light" }: { frame: number; tone?: "light" | "dark" }) {
  const c = CHAPTERS[chapterIndexAt(frame)];
  return (
    <p key={c.id} className={cx("mx-auto mt-4 max-w-2xl animate-gj-in text-center text-[15px] leading-relaxed", tone === "dark" ? "text-white/65" : "text-gj-muted")}>
      <span className={cx("font-semibold", tone === "dark" ? "text-white" : "text-gj-ink")}>{c.title}.</span> {c.blurb}
    </p>
  );
}

// ── full-screen tour ─────────────────────────────────────────
function Theater({ startFrame, onClose }: { startFrame: number; onClose: (frame: number) => void }) {
  const ref = useRef<PlayerRef>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const { frame, playing } = usePlayerState(ref, startFrame);
  const reduced = useReducedMotion();
  const c = CHAPTERS[chapterIndexAt(frame)];

  const close = useCallback(() => onClose(ref.current?.getCurrentFrame() ?? startFrame), [onClose, startFrame]);
  const goTo = useCallback((i: number) => {
    const n = Math.max(0, Math.min(CHAPTERS.length - 1, i));
    ref.current?.seekTo(CHAPTERS[n].from);
    ref.current?.play();
  }, []);

  // scroll lock + focus management
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    if (!reduced) ref.current?.play();
  }, [reduced]);

  // keyboard: Esc close · Space play/pause · ←/→ chapters · Tab stays inside the dialog
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = chapterIndexAt(ref.current?.getCurrentFrame() ?? startFrame);
      if (e.key === "Escape") close();
      else if (e.key === " ") {
        e.preventDefault();
        ref.current?.toggle();
      } else if (e.key === "ArrowRight") goTo(i + 1);
      else if (e.key === "ArrowLeft") goTo(i - 1);
      else if (e.key === "Tab" && dialog.current) {
        const f = dialog.current.querySelectorAll<HTMLElement>("button");
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close, goTo, startFrame]);

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="GooseJobs product tour"
      className={`${fraunces.variable} landing fixed inset-0 z-[100] flex animate-gj-fade items-center justify-center bg-gj-ink/95 px-4 py-5 backdrop-blur-sm sm:px-8`}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div className="flex w-full max-w-[1400px] flex-col">
        <div className="mb-4 flex items-center gap-3 text-white">
          <span className="font-mono text-xs text-white/50">
            {c.n} / {String(CHAPTERS.length).padStart(2, "0")}
          </span>
          <h2 className="truncate font-display text-lg font-semibold sm:text-2xl">{c.title}</h2>
          {c.soon && <span className="shrink-0 rounded-full border border-white/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/70">Coming soon</span>}
          <button
            ref={closeBtn}
            type="button"
            onClick={close}
            aria-label="Close tour"
            className="ml-auto grid size-10 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-gj-accent"
          >
            <CloseIcon />
          </button>
        </div>

        <div
          className="relative mx-auto w-full animate-gj-in overflow-hidden rounded-xl bg-white ring-1 ring-white/15"
          style={{ aspectRatio: `${EMBED.w} / ${EMBED.h}`, maxWidth: `min(100%, calc((100dvh - 250px) * ${ASPECT}))` }}
        >
          <Player
            ref={ref}
            component={GooseJobsDemo}
            inputProps={INPUT_PROPS}
            durationInFrames={EMBED.outFrame}
            compositionWidth={EMBED.w}
            compositionHeight={EMBED.h}
            fps={FPS}
            inFrame={EMBED.inFrame}
            outFrame={EMBED.outFrame - 1}
            initialFrame={startFrame}
            loop
            controls={false}
            clickToPlay
            doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false}
            style={{ width: "100%", height: "100%" }}
          />
          <button
            type="button"
            onClick={() => ref.current?.toggle()}
            aria-label={playing ? "Pause" : "Play"}
            className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-gj-ink/80 text-white shadow-lg transition hover:bg-gj-ink"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>

        <ChapterRail frame={frame} onSelect={goTo} tone="dark" className="mx-auto mt-5 w-full max-w-[1100px]" />
        <ChapterBlurb frame={frame} tone="dark" />
        <p className="mt-2 text-center text-xs text-white/40 sm:hidden">Tip: turn your phone sideways for a bigger view.</p>
      </div>
    </div>,
    document.body,
  );
}

// ── inline hero demo ─────────────────────────────────────────
export function HeroDemo({ className }: { className?: string }) {
  const playerRef = useRef<PlayerRef>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { frame, playing } = usePlayerState(playerRef, START_FRAME);
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [wantsPlay, setWantsPlay] = useState(true);
  const [theater, setTheater] = useState<{ frame: number } | null>(null);
  const active = chapterIndexAt(frame);
  const c = CHAPTERS[active];

  // no autoplay for reduced-motion users (they still get the play button + chapters)
  useEffect(() => {
    if (reduced) setWantsPlay(false);
  }, [reduced]);

  // only play while on screen
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio >= 0.25), { threshold: [0, 0.25, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const shouldPlay = inView && wantsPlay && !theater;
  useEffect(() => {
    const p = playerRef.current;
    if (!p) return;
    if (shouldPlay) p.play();
    else p.pause();
  }, [shouldPlay]);

  const goTo = useCallback((i: number) => {
    const n = Math.max(0, Math.min(CHAPTERS.length - 1, i));
    playerRef.current?.seekTo(CHAPTERS[n].from);
    setWantsPlay(true);
  }, []);

  const openTheater = useCallback(() => {
    setTheater({ frame: playerRef.current?.getCurrentFrame() ?? START_FRAME });
  }, []);

  const closeTheater = useCallback((f: number) => {
    playerRef.current?.seekTo(f);
    setTheater(null);
  }, []);

  // "Watch the tour" buttons anywhere on the page
  useEffect(() => {
    const on = (e: Event) => {
      const ch = (e as CustomEvent<{ chapter?: number }>).detail?.chapter ?? 0;
      setTheater({ frame: CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, ch))].from });
    };
    window.addEventListener(OPEN_TOUR_EVENT, on);
    return () => window.removeEventListener(OPEN_TOUR_EVENT, on);
  }, []);

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowRight") goTo(active + 1);
    if (e.key === "ArrowLeft") goTo(active - 1);
  };

  return (
    // Size by height as well as width: the frame + chapter rail + caption (~160px) must fit under the
    // sticky nav (~72px) with breathing room, so on short laptop screens the whole demo is visible at once.
    // Never below 560px wide (landscape phones fall back to normal scrolling).
    <div
      className={cx("relative mx-auto w-full", className)}
      style={{ maxWidth: `min(1180px, max(560px, calc((100svh - 280px) * ${ASPECT.toFixed(4)})))` }}
      onKeyDown={onKeyDown}
    >
      {/* soft teal glow behind the frame */}
      <div aria-hidden className="pointer-events-none absolute -inset-x-16 -top-16 bottom-24 -z-10 bg-[radial-gradient(55%_55%_at_50%_45%,var(--color-gj-teal-soft),transparent_72%)]" />

      <div
        ref={stageRef}
        className="group relative overflow-hidden rounded-2xl border-2 border-gj-ink bg-white shadow-[5px_6px_0_var(--color-gj-ink)] sm:rounded-[22px] sm:shadow-[7px_9px_0_var(--color-gj-ink)]"
        style={{ aspectRatio: `${EMBED.w} / ${EMBED.h}` }}
      >
        <Player
          ref={playerRef}
          component={GooseJobsDemo}
          inputProps={INPUT_PROPS}
          durationInFrames={EMBED.outFrame}
          compositionWidth={EMBED.w}
          compositionHeight={EMBED.h}
          fps={FPS}
          inFrame={EMBED.inFrame}
          outFrame={EMBED.outFrame - 1}
          initialFrame={START_FRAME}
          loop
          controls={false}
          clickToPlay={false}
          doubleClickToFullscreen={false}
          spaceKeyToPlayOrPause={false}
          style={{ width: "100%", height: "100%" }}
        />

        {/* whole frame = "expand" target */}
        <button type="button" onClick={openTheater} aria-label="Open the full-screen product tour" className="absolute inset-0 cursor-zoom-in focus-visible:outline-none" />

        {/* desktop hover hint */}
        <div className="pointer-events-none absolute left-1/2 top-4 hidden -translate-x-1/2 -translate-y-1 items-center gap-2 rounded-full bg-gj-ink/85 px-3.5 py-1.5 text-xs font-semibold text-white opacity-0 shadow-lg transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
          <ExpandIcon /> Click to watch full screen
        </div>

        {/* control bar: on hover/focus for mouse users, always on touch screens */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-gj-ink/75 via-gj-ink/30 to-transparent px-3 pb-3 pt-12 opacity-0 transition duration-200 group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 sm:px-4 sm:pb-4">
          <button
            type="button"
            onClick={() => setWantsPlay((w) => !(w && playing))}
            aria-label={playing ? "Pause demo" : "Play demo"}
            className="pointer-events-auto grid size-9 place-items-center rounded-full bg-white text-gj-ink shadow-md transition hover:scale-105 sm:size-10"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
          <span className="truncate text-xs font-semibold text-white sm:text-sm">
            <span className="font-mono opacity-70">{c.n}</span> {c.label}
          </span>
          <button
            type="button"
            onClick={openTheater}
            className="pointer-events-auto ml-auto inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-semibold text-gj-ink shadow-md transition hover:scale-[1.03] sm:px-3.5 sm:text-sm"
          >
            <ExpandIcon />
            <span className="hidden sm:inline">Full screen</span>
          </button>
        </div>
      </div>

      <ChapterRail frame={frame} onSelect={goTo} className="mt-6" />
      <ChapterBlurb frame={frame} />

      {theater && <Theater startFrame={theater.frame} onClose={closeTheater} />}
    </div>
  );
}
