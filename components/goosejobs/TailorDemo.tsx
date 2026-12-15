"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ClickBurst, GloveSvg } from "./GloveCursor";

/**
 * "Your resume, rewritten for each job", as real HTML (crisp at every size, no video player).
 * One resume, two states: "before" (the user's bullet) and "after" (tailored to the job).
 * When the toggle scrolls into view, the demo's goose glove flies in and clicks
 * "Tailored for this job" (wind-up, squash, impact burst: same moves as the product demo).
 * People can flip back and forth themselves; touching the toggle cancels the glove.
 *
 * The rewrite only reuses facts already in the (fictional) resume, matching the generator's rule
 * "Do NOT invent skills or experiences the candidate does not have" (job_finder/services/generation.py):
 * FAISS and Docker come from the Projects line, REST APIs is left out.
 *
 * Fit: two columns from md up, so heading → panel fits under the sticky nav on laptops
 * (short: = max-height 820px tightens spacing). Fluidity / vitals: only opacity and transform are
 * animated (plus one small SVG ring); both states share one grid cell, so switching never moves the
 * layout. Reduced motion: shows the tailored state, no glove, no motion.
 */

type View = "before" | "after";

const ASKS: { skill: string; found: boolean }[] = [
  { skill: "Python", found: true },
  { skill: "RAG", found: true },
  { skill: "FAISS", found: true },
  { skill: "Docker", found: true },
  { skill: "REST APIs", found: false },
];

const BEFORE = "Made a chatbot for my final-year project using Python.";
const AFTER: { t: string; k?: boolean }[] = [
  { t: "Built a " },
  { t: "Python", k: true },
  { t: " chatbot for my final-year project that answers questions from course documents using " },
  { t: "RAG", k: true },
  { t: " and a " },
  { t: "FAISS", k: true },
  { t: " vector index, packaged with " },
  { t: "Docker", k: true },
  { t: " for the demo." },
];
const LETTER =
  "Dear Kite Analytics team, I'm applying for the Junior AI Engineer role in Tunis. For my final-year project I built a retrieval chatbot in Python with a FAISS index and shipped it in Docker…";

const SCORE = { before: 62, after: 88 };

// choreography (ms after switching to "after"); going back is instant and undelayed
// The whole reveal takes ~6 s: strike → new bullet → skills checked → score → letter typed by the pencil goose.
const AT = { strike: 650, swap: 700, keys: 1000, keyStep: 230, checks: 1150, checkStep: 170, score: 1050, scoreDur: 1300, letter: 2200, type: 2700, typeDur: 3200, goose: 3000 };
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}

/** Counts from the current value to `to` with an ease-out, after `delay` ms. */
function useCountTo(to: number, delay: number, instant: boolean) {
  const [n, setN] = useState<number>(SCORE.before);
  const from = useRef(n);
  useEffect(() => {
    if (instant) {
      setN(to);
      from.current = to;
      return;
    }
    let raf = 0;
    const start = from.current;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / AT.scoreDur));
      const v = Math.round(start + (to - start) * (1 - Math.pow(1 - p, 3)));
      from.current = v;
      setN(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, instant]);
  return n;
}

/** How many characters of the letter are showing: types them out after `delay` ms, over `dur` ms. */
function useTyped(on: boolean, total: number, delay: number, dur: number, instant: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!on) {
      setN(0);
      return;
    }
    if (instant) {
      setN(total);
      return;
    }
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      setN(Math.round(total * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, total, delay, dur, instant]);
  return n;
}

function Check() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4.2 12.6c1.7 1.3 3.2 2.9 4.5 4.9C11.4 11.7 15 7.4 20.2 4.6" />
    </svg>
  );
}

const T = (x: number, y: number) => `translate(${x}px, ${y}px)`;

export function TailorDemo() {
  const [view, setView] = useState<View>("before");
  const touched = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLDivElement>(null);
  const afterBtn = useRef<HTMLButtonElement>(null);
  const resumeCard = useRef<HTMLElement>(null);
  const glove = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const on = view === "after";
  const viewRef = useRef<View>(view);
  viewRef.current = view;

  /** stop the glove wherever it is and hide it */
  const stopGlove = () => {
    for (const el of [glove.current, hand.current, burst.current]) el?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    if (glove.current) glove.current.style.opacity = "0";
  };

  // the glove flies in and clicks "Tailored for this job" when the toggle is well on screen, and
  // repeats while the section stays on screen: click → reveal → time to read → back to the
  // original → click again. Stops for good once the visitor uses the toggle themselves.
  useEffect(() => {
    if (reduced) {
      if (!touched.current) setView("after");
      return;
    }
    const el = toggle.current;
    if (!el) return;
    let cancelled = false;
    const ok = () => !cancelled && !touched.current;

    const play = async () => {
      const r = root.current?.getBoundingClientRect();
      const b = afterBtn.current?.getBoundingClientRect();
      const g = glove.current;
      const h = hand.current;
      const bu = burst.current;
      if (!r || !b || !g || !h || !bu) return;
      // phones: the trigger is the resume card, so the toggle may be above the screen. Then skip
      // the glove and just switch, so the change still happens where the visitor is looking.
      if (b.top < 64 || b.bottom > window.innerHeight) {
        setView("after");
        return true;
      }
      // the panel may be shrunk with CSS zoom on short screens (.gj-tailor-fit): rects are on-screen
      // pixels, transforms inside are local ones, so convert
      const z = r.width / (root.current?.offsetWidth || r.width) || 1;
      const tx = (b.left - r.left + b.width * 0.6) / z;
      const ty = (b.top - r.top + b.height * 0.58) / z;
      const sx = Math.min(tx + 170, r.width / z - 24);
      const sy = ty + 130;

      g.style.transform = T(sx, sy);
      g.style.opacity = "1";
      // pop in with a spin
      await h.animate(
        [
          { transform: "rotate(22deg) scale(0)" },
          { transform: "rotate(-26deg) scale(1.08)", offset: 0.7 },
          { transform: "rotate(-18deg) scale(1)" },
        ],
        { duration: 540, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" },
      ).finished;
      await sleep(280);
      if (!ok()) return stopGlove();

      // travel: lean into the motion, wobble when it stops
      const move = g.animate([{ transform: T(sx, sy) }, { transform: T(tx, ty) }], { duration: 900, easing: "cubic-bezier(.55,0,.15,1)", fill: "forwards" });
      h.animate(
        [
          { transform: "rotate(-18deg) scale(1)" },
          { transform: "rotate(-31deg) scale(0.97, 1.05)", offset: 0.45 },
          { transform: "rotate(-11deg) scale(1)", offset: 0.82 },
          { transform: "rotate(-21deg) scale(1)", offset: 0.92 },
          { transform: "rotate(-18deg) scale(1)" },
        ],
        { duration: 1150, easing: "ease-out", fill: "forwards" },
      );
      await move.finished;
      await sleep(300);
      if (!ok()) return stopGlove();

      // wind-up → squash (the click)
      await h.animate(
        [
          { transform: "rotate(-18deg) scale(1)" },
          { transform: "rotate(-25deg) scale(1.07)", offset: 0.55 },
          { transform: "rotate(-8deg) scale(1.08, 0.8)" },
        ],
        { duration: 320, easing: "ease-in", fill: "forwards" },
      ).finished;
      if (!ok()) return stopGlove();
      setView("after");
      afterBtn.current?.animate([{ transform: "translateY(0)" }, { transform: "translateY(2px)" }, { transform: "translateY(0)" }], { duration: 300, easing: "ease-out" });

      // impact burst at the fingertip
      bu.style.transform = T(tx, ty);
      const ring = bu.querySelector<SVGGElement>('[data-burst="ring"]');
      const rays = bu.querySelector<SVGGElement>('[data-burst="rays"]');
      ring?.animate([{ transform: "scale(0.3)", opacity: 1 }, { transform: "scale(1.9)", opacity: 0 }], { duration: 700, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
      rays?.animate([{ transform: "scale(0.6)", opacity: 1 }, { transform: "scale(1.7)", opacity: 0 }], { duration: 660, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });

      // springy release
      await h.animate(
        [
          { transform: "rotate(-8deg) scale(1.08, 0.8)" },
          { transform: "rotate(-21deg) scale(0.96, 1.06)", offset: 0.4 },
          { transform: "rotate(-17deg) scale(1.01, 0.99)", offset: 0.7 },
          { transform: "rotate(-18deg) scale(1)" },
        ],
        { duration: 600, easing: "ease-out", fill: "forwards" },
      ).finished;
      await sleep(1000);
      if (cancelled) return stopGlove();

      // a little wave, then gone
      await h.animate(
        [
          { transform: "rotate(-18deg) scale(1)" },
          { transform: "rotate(-4deg) scale(1)", offset: 0.25 },
          { transform: "rotate(-30deg) scale(1)", offset: 0.5 },
          { transform: "rotate(-12deg) scale(0.9)", offset: 0.75 },
          { transform: "rotate(-18deg) scale(0)" },
        ],
        { duration: 780, easing: "ease-in-out", fill: "forwards" },
      ).finished;
      stopGlove();
      return true;
    };

    // after the click: the letter finishes typing at AT.type + AT.typeDur, then time to read it.
    // The glove's own exit (release + pause + wave) has already used about 2.4 s of that.
    const HOLD = AT.type + AT.typeDur + 3500 - 2400;
    const REST = 1600; // on the original resume before the next click
    let visible = false;
    let running = false;
    const loop = async () => {
      if (running) return;
      running = true;
      await sleep(350);
      while (ok() && visible) {
        if (viewRef.current === "after") {
          setView("before");
          await sleep(REST);
          if (!ok() || !visible) break;
        }
        const done = await play();
        if (!done || !ok()) break;
        await sleep(HOLD);
        if (!ok()) break;
        setView("before");
        await sleep(REST);
      }
      running = false;
    };

    // desktop/tablet: the toggle is fully visible and in the upper ~70% of the screen.
    // phones (< 640px): the resume card is 60% on screen, since that is where the change shows.
    const phone = window.matchMedia("(width < 40rem)").matches;
    const target = phone && resumeCard.current ? resumeCard.current : el;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && ok()) loop();
      },
      phone ? { threshold: 0.6 } : { threshold: 1, rootMargin: "0px 0px -30% 0px" },
    );
    io.observe(target);
    return () => {
      cancelled = true;
      io.disconnect();
      stopGlove();
    };
  }, [reduced]);

  const pick = (v: View) => {
    touched.current = true;
    stopGlove();
    setView(v);
  };

  /** transition styles: delayed on the way in, immediate on the way back */
  const tr = (delay: number, ms = 650): React.CSSProperties =>
    reduced ? { transition: "none" } : { transition: `opacity ${ms}ms ${EASE}, transform ${ms}ms ${EASE}`, transitionDelay: on ? `${delay}ms` : "0ms" };

  const score = useCountTo(on ? SCORE.after : SCORE.before, on ? AT.score : 0, reduced);
  const typedN = useTyped(on, LETTER.length, AT.type, AT.typeDur, reduced);
  const writing = on && !reduced && typedN > 0 && typedN < LETTER.length;
  const C = 2 * Math.PI * 24;
  const scoreColor = score >= 85 ? "#2f8a55" : "#b7791f";

  let keyIndex = 0;

  return (
    <div ref={root} className="relative">
      {/* the toggle: real buttons, so it works with keyboard and screen readers */}
      <div className="flex justify-center md:justify-start">
        <div
          ref={toggle}
          role="group"
          aria-label="Which version of the resume to show"
          className="inline-flex rounded-xl border-2 border-gj-ink bg-white p-1 shadow-[3px_4px_0_var(--color-gj-ink)]"
        >
          {(["before", "after"] as const).map((v) => (
            <button
              key={v}
              ref={v === "after" ? afterBtn : undefined}
              type="button"
              aria-pressed={view === v}
              onClick={() => pick(v)}
              className={`h-10 max-sm:h-11 max-sm:whitespace-nowrap max-sm:px-3 rounded-lg px-4 text-[14px] font-semibold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-gj-accent/50 sm:px-5 sm:text-[15px] ${
                view === v ? "bg-gj-ink text-white" : "text-gj-ink/70 hover:text-gj-ink"
              }`}
            >
              {v === "before" ? "Your resume" : "Tailored for this job"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 max-sm:grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] md:gap-6 short:lg:mt-4">
        {/* ── the job ─────────────────────────────────────────── */}
        <article className="rounded-2xl border-2 border-gj-ink bg-white p-5 shadow-[4px_5px_0_var(--color-gj-ink)] lg:p-6 short:lg:p-5">
          <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-gj-muted">The job</p>
          <h3 className="mt-1.5 font-display text-[22px] font-bold leading-tight tracking-[-0.015em] text-gj-ink lg:text-[24px]">Junior AI Engineer</h3>
          <p className="mt-1 text-[15px] text-gj-muted">Kite Analytics · Tunis</p>

          <p className="mt-5 text-[14px] font-semibold text-gj-ink max-sm:mt-3.5 short:lg:mt-4">They ask for</p>
          <ul className="mt-2.5 flex flex-wrap gap-2 max-sm:-mx-5 max-sm:flex-nowrap max-sm:gap-1.5 max-sm:overflow-x-auto max-sm:px-5 max-sm:pb-1 max-sm:[scrollbar-width:none] max-sm:[mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-28px),transparent)]">
            {ASKS.map(({ skill, found }, i) => (
              <li
                key={skill}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border-2 px-3 text-[14px] font-semibold max-sm:h-8 max-sm:px-2.5 max-sm:text-[13px] transition-colors duration-500 motion-reduce:transition-none ${
                  on && found
                    ? "border-gj-ink bg-goose-teal text-gj-ink"
                    : on && !found
                      ? "border-gj-ink/25 bg-transparent text-gj-muted line-through"
                      : "border-gj-ink bg-goose-teal-soft text-gj-ink"
                }`}
                style={reduced ? undefined : { transitionDelay: on ? `${AT.checks + i * AT.checkStep}ms` : "0ms" }}
              >
                {found && (
                  <span className="-ml-0.5 inline-flex" style={{ ...tr(AT.checks + i * AT.checkStep, 480), opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(0.4)" }}>
                    <Check />
                  </span>
                )}
                {skill}
              </li>
            ))}
          </ul>
          {/* always takes its space, so showing it moves nothing */}
          <p
            className="mt-3 text-[13px] font-semibold leading-snug text-[#c0392b]"
            style={{ ...tr(AT.checks + 4 * AT.checkStep + 120), opacity: on ? 1 : 0, transform: on ? "none" : "translateY(-4px)" }}
            aria-hidden={!on}
          >
            REST APIs: not in your resume, so it&apos;s left out
          </p>
        </article>

        {/* ── the resume, with the goose peeking over its top edge ─────────── */}
        <div className="relative mt-14 md:mt-0">
          {/* the ledge in the drawing (85.1% down) sits on the sheet's top border: top = -0.851 × (w × 430/658) */}
          <div aria-hidden className="pointer-events-none absolute -top-[56px] right-[18%] z-10 w-[100px] lg:-top-[73px] lg:w-[132px]">
            <span
              className="absolute right-[86%] top-1 whitespace-nowrap rounded-xl rounded-br-sm border-2 border-gj-ink bg-white px-2.5 py-1 font-display text-[14px] font-bold text-gj-ink shadow-[2px_3px_0_var(--color-gj-ink)] lg:top-2 lg:text-[15px]"
              style={{ ...tr(AT.goose, 550), opacity: on ? 1 : 0, transform: on ? "scale(1) rotate(-3deg)" : "scale(0.6) rotate(-3deg)", transformOrigin: "100% 100%" }}
            >
              No made-up skills.
            </span>
            <Image src="/goose/goose-peek.webp" alt="" width={658} height={430} loading="lazy" sizes="132px" className="h-auto w-full" />
          </div>

          <article ref={resumeCard} className="relative rounded-2xl border-2 border-gj-ink bg-gj-paper p-5 shadow-[6px_7px_0_var(--color-gj-ink)] lg:p-6 short:lg:px-6 short:lg:py-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-[22px] font-bold leading-tight tracking-[-0.015em] text-gj-ink lg:text-[25px]">Amira Ben Salah</h3>
                <p className="mt-1 text-[15px] text-gj-muted">Junior developer, Tunis</p>
              </div>
              {/* match score */}
              <div className="flex shrink-0 items-center gap-2" role="img" aria-label={`Match score ${on ? SCORE.after : SCORE.before} out of 100`}>
                <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gj-muted">match</span>
                <span className="relative grid size-[58px] place-items-center">
                  <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden className="absolute inset-0 -rotate-90">
                    <circle cx="29" cy="29" r="24" fill="#fff" stroke="rgba(26,23,18,0.12)" strokeWidth="5.5" />
                    <circle cx="29" cy="29" r="24" fill="none" stroke={scoreColor} strokeWidth="5.5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)} />
                  </svg>
                  <span className="relative font-display text-[20px] font-bold leading-none tabular-nums text-gj-ink" aria-hidden>
                    {score}
                  </span>
                </span>
              </div>
            </div>

            <div className="mt-3 h-0.5 rounded bg-gj-ink/80" />

            <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-gj-muted">Experience</p>
            {/* both versions share one grid cell: the box is always the taller one's height */}
            <div className="mt-1.5 grid text-[16px] leading-[1.7] text-gj-ink lg:text-[17px] short:lg:text-[16px]">
              <p className="col-start-1 row-start-1" aria-hidden={on} style={{ ...tr(AT.swap - 60, 450), opacity: on ? 0 : 1, transform: on ? "translateY(-8px)" : "none" }}>
                <span className="mr-1.5">•</span>
                <span className="relative">
                  {BEFORE}
                  {/* the red pen stroke */}
                  <span
                    aria-hidden
                    className="absolute left-0 right-0 top-[55%] h-[3px] origin-left rounded bg-[#c0392b]"
                    style={reduced ? { transform: "scaleX(0)" } : { transition: `transform ${AT.strike}ms cubic-bezier(.65,0,.35,1)`, transform: on ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </span>
              </p>
              <p className="col-start-1 row-start-1" aria-hidden={!on} style={{ ...tr(AT.swap, 600), opacity: on ? 1 : 0, transform: on ? "none" : "translateY(8px)" }}>
                <span className="mr-1.5">•</span>
                {AFTER.map((s, i) => {
                  if (!s.k) return <span key={i}>{s.t}</span>;
                  const d = AT.keys + keyIndex++ * AT.keyStep;
                  return (
                    <span
                      key={i}
                      className="mx-px inline-block rounded-md border-[1.5px] border-gj-ink bg-goose-teal-soft px-1.5 font-semibold leading-[1.4]"
                      style={{ ...tr(d, 480), opacity: on ? 1 : 0, transform: on ? "scale(1)" : "scale(0.85)" }}
                    >
                      {s.t}
                    </span>
                  );
                })}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gj-muted">Projects</p>
              <p className="font-mono text-[12px] font-semibold text-gj-accent" style={{ ...tr(AT.keys + 4 * AT.keyStep), opacity: on ? 1 : 0 }} aria-hidden={!on}>
                ↓ FAISS and Docker come from here
              </p>
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-gj-muted">
              Document Q&amp;A bot: Python,{" "}
              {["FAISS index", "Docker demo"].map((w, i) => (
                <span key={w}>
                  <span
                    className={`mx-[3px] rounded-[3px] outline-offset-2 transition-colors duration-500 motion-reduce:transition-none ${on ? "bg-goose-teal-soft text-gj-ink shadow-[0_0_0_2px_var(--color-goose-teal-soft)] outline-[1.5px] outline-dashed outline-gj-ink" : ""}`}
                    style={reduced ? undefined : { transitionDelay: on ? `${AT.keys + (2 + i) * AT.keyStep}ms` : "0ms" }}
                  >
                    {w}
                  </span>
                  {i === 0 ? ", " : ""}
                </span>
              ))}
            </p>
          </article>
        </div>
      </div>

      {/* ── the cover letter: placeholder until the resume fits, same cell so nothing moves ── */}
      <div className="mt-5 grid md:mt-6 short:lg:mt-5">
        <div
          className="col-start-1 row-start-1 flex items-center rounded-2xl border-2 border-dashed border-gj-ink/30 px-5 py-3.5 text-[15px] font-medium text-gj-ink/55 lg:px-6"
          aria-hidden={on}
          style={{ ...tr(AT.letter - 150, 400), opacity: on ? 0 : 1 }}
        >
          Cover letter: written once your resume fits the job
        </div>
        <div
          className="relative col-start-1 row-start-1 rounded-2xl border-2 border-gj-ink bg-gj-cream py-3.5 pl-[86px] pr-5 max-sm:pl-5 shadow-[4px_5px_0_var(--color-gj-ink)] lg:py-4 lg:pl-[150px] lg:pr-6 short:lg:py-3.5"
          aria-hidden={!on}
          style={{ ...tr(AT.letter, 650), opacity: on ? 1 : 0, transform: on ? "none" : "translateY(10px)" }}
        >
          {/* the red-pencil goose writes the letter: pops in with the card, wiggles while it types */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 left-2 w-[70px] max-sm:bottom-auto max-sm:left-3 max-sm:top-1.5 max-sm:w-[58px] lg:left-4 lg:w-[122px]"
            style={{ ...tr(AT.letter + 200, 550), opacity: on ? 1 : 0, transform: on ? "none" : "translateY(14px) scale(0.85)", transformOrigin: "50% 100%" }}
          >
            <Image
              src="/goose/goose-red-pencil.webp"
              alt=""
              width={787}
              height={800}
              loading="lazy"
              sizes="122px"
              className={`h-auto w-full ${writing ? "gj-pencil-write" : ""}`}
            />
          </span>
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-gj-muted max-sm:flex max-sm:min-h-[50px] max-sm:items-center max-sm:pl-[60px]">Cover letter, first lines</p>
          <p className="relative mt-1.5 font-display text-[16px] leading-relaxed text-gj-ink max-sm:line-clamp-4 lg:text-[18px] short:lg:text-[16px]">
            <span className="sr-only">{LETTER}</span>
            {/* the full letter, invisible, sets the size once; the typed text is drawn over it and only
                grows from a fixed start, so nothing ever moves (no layout shift while typing) */}
            <span aria-hidden className="text-transparent">
              {LETTER}
            </span>
            <span aria-hidden className="absolute inset-0">
              {LETTER.slice(0, typedN)}
            </span>
          </p>
        </div>
      </div>

      {/* the goose glove (from the product demo) and its click burst; hidden until it plays */}
      <div ref={burst} aria-hidden className="pointer-events-none absolute left-0 top-0 z-30">
        <ClickBurst />
      </div>
      <div
        ref={glove}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-30 opacity-0 [filter:drop-shadow(3px_4px_0_rgba(20,20,17,0.14))_drop-shadow(0_8px_10px_rgba(20,20,17,0.16))]"
      >
        <div ref={hand} style={{ transformOrigin: "0 0", transform: "rotate(-18deg) scale(0)" }}>
          <GloveSvg height={58} />
        </div>
      </div>
    </div>
  );
}
