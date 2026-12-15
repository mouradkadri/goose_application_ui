"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { usePhone } from "./usePhone";

/**
 * "Then it helps you apply": a full-width journey tracker. The features ride on the cards as
 * attachments (cover letter on an applied job, prep questions and a follow-up on interviews,
 * a deadline on the offer), with three captions under the columns.
 *
 * One card (ML Engineer, LLM apps) is the only element with the ink border + offset shadow. The
 * first time the board scrolls into view it moves from Applied into the dashed slot in Interview
 * (FLIP: drawn in its final place, animated in from where it was; transform only), then its
 * "12 prep questions" chip fades in. The board's height is the same before and after, so nothing
 * below it moves. Server render, reduced motion and phones (< 768px) get the final state.
 * Mock data is fictional: the same companies, places and scores as the rest of the page.
 */

const COLS = "md:grid-cols-[1.3fr_1.1fr_0.9fr]";

function Chip({ tone, children }: { tone: "orange" | "navy"; children: ReactNode }) {
  const cls = tone === "orange" ? "bg-gj-accent/[0.12] text-gj-accent-ink" : "bg-night/[0.09] text-night";
  return <span className={`inline-block rounded-md px-2 py-0.5 text-[13px] font-semibold ${cls}`}>{children}</span>;
}

function Card({ role, meta, children }: { role: string; meta: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl bg-white px-4 py-3.5">
      <div className="text-[15px] font-semibold leading-snug text-gj-ink">{role}</div>
      <div className="mt-0.5 text-[13px] text-gj-ink/65">{meta}</div>
      {children && <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">{children}</div>}
    </div>
  );
}

function Column({ name, sage, children, className = "" }: { name: string; sage?: boolean; children: ReactNode; className?: string }) {
  return (
    <div aria-hidden className={`flex flex-col rounded-2xl p-3 sm:p-4 ${sage ? "bg-goose-teal-soft" : "bg-paper-2"} ${className}`}>
      <div className="px-1 pb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-gj-ink/70">{name}</div>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

const CAPTIONS = [
  "A cover letter is drafted from your resume when you apply.",
  "Interview prep is built from that job's post and your gaps.",
  "Offers and deadlines stay in one place.",
];

// ── phones (< 640px): one job moving through the three stages ────────────────────────────
// Desktop keeps the three-column board above. Here the same story is told with one card:
// ML Engineer, LLM apps (Lumen Labs, 90 match) gets its cover letter, then prep questions and an
// interview time, then an offer. All three states share one grid cell, so the height never
// changes. It advances every few seconds only while on screen and never with reduced motion;
// the step buttons jump straight to a stage.
const STAGES = [
  { name: "Applied", sage: false, chips: [<span key="m" className="text-[14px] font-semibold tabular-nums text-[#15803d]">90 match</span>, <Chip key="c" tone="orange">Cover letter attached</Chip>] },
  { name: "Interview", sage: false, chips: [<Chip key="p" tone="navy">12 prep questions</Chip>, <span key="t" className="text-[14px] text-gj-ink/70">Thu 10:00 · follow up sent</span>] },
  { name: "Offer", sage: true, chips: [<span key="r" className="text-[14px] font-semibold text-gj-ink">Reply by Friday</span>] },
];
const STAGE_MS = 3400;

function PhoneJourney() {
  const box = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [onScreen, setOnScreen] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!auto || reduced || !onScreen) return;
    const t = setTimeout(() => setI((n) => (n + 1) % STAGES.length), STAGE_MS);
    return () => clearTimeout(t);
  }, [i, auto, reduced, onScreen]);

  const pick = (n: number) => {
    setAuto(false); // the visitor took over: no more automatic steps
    setI(n);
  };

  return (
    <div ref={box} className="mt-8">
      <p className="sr-only">
        An example: one job, ML Engineer, LLM apps at Lumen Labs, moving from applied (cover letter attached) to interview (12 prep
        questions, Thursday at 10:00) to an offer (reply by Friday).
      </p>
      {/* steps: a line that fills as the card moves on */}
      <div className="relative grid grid-cols-3">
        <div aria-hidden className="absolute left-[16.6%] right-[16.6%] top-[21px] h-0.5 bg-gj-ink/12" />
        <div
          aria-hidden
          className="absolute left-[16.6%] top-[21px] h-0.5 bg-gj-accent transition-[width] duration-500 ease-out motion-reduce:transition-none"
          style={{ width: `${(i / (STAGES.length - 1)) * 66.8}%` }}
        />
        {STAGES.map((s, n) => (
          <button
            key={s.name}
            type="button"
            onClick={() => pick(n)}
            aria-pressed={i === n}
            className="relative flex min-h-11 flex-col items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-gj-ink/60 outline-none focus-visible:text-gj-ink aria-pressed:text-gj-ink"
          >
            <span
              className={`grid size-[26px] place-items-center rounded-full border-2 text-[12px] transition-colors duration-300 ${
                n <= i ? "border-gj-ink bg-gj-accent text-white" : "border-gj-ink/25 bg-gj-paper text-gj-ink/50"
              } mt-2`}
            >
              {n + 1}
            </span>
            {s.name}
          </button>
        ))}
      </div>

      {/* the card, in the current stage's column color; all three states stacked in one cell */}
      <div aria-hidden className="mt-4 grid">
        {STAGES.map((s, n) => (
          <div
            key={s.name}
            className={`col-start-1 row-start-1 rounded-2xl p-3 transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${s.sage ? "bg-goose-teal-soft" : "bg-paper-2"}`}
            style={{ opacity: i === n ? 1 : 0, transform: i === n ? "none" : n < i ? "translateX(-14px)" : "translateX(14px)", pointerEvents: i === n ? "auto" : "none" }}
          >
            <div className="px-1 pb-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-gj-ink/70">{s.name}</div>
            <div className="rotate-[1.5deg] rounded-xl border-2 border-gj-ink bg-white px-4 py-3.5 shadow-[4px_5px_0_var(--color-gj-ink)]">
              <div className="text-[16px] font-semibold leading-snug text-gj-ink">ML Engineer, LLM apps</div>
              <div className="mt-0.5 text-[14px] text-gj-ink/65">Lumen Labs · Remote</div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">{s.chips}</div>
            </div>
          </div>
        ))}
      </div>

      {/* caption for the current stage, same cell trick so the height stays put */}
      <div aria-live="polite" className="mt-4 grid">
        {CAPTIONS.map((c, n) => (
          <p
            key={c}
            className="col-start-1 row-start-1 px-1 text-[16px] leading-relaxed text-gj-ink/80 transition-opacity duration-500 motion-reduce:transition-none"
            style={{ opacity: i === n ? 1 : 0 }}
            aria-hidden={i !== n}
          >
            <span className="mr-2 font-mono text-[13px] font-semibold text-gj-accent">0{n + 1}</span>
            {c}
          </p>
        ))}
      </div>
    </div>
  );
}

export function AfterMatchSection() {
  const phone = usePhone();
  const board = useRef<HTMLDivElement>(null);
  const mover = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLSpanElement>(null);
  const from = useRef<DOMRect | null>(null);
  // final state by default: what the server renders, and what reduced motion / phones keep
  const [moved, setMoved] = useState(true);
  const [animate, setAnimate] = useState(false);

  // on capable screens, start in the "before" state (the board is far below the fold at load)
  useLayoutEffect(() => {
    const ok = !window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(min-width: 768px)").matches;
    if (ok) setMoved(false);
  }, []);

  // first time the board is well in view: remember where the card is, then move it
  useEffect(() => {
    if (moved) return;
    const el = board.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        from.current = mover.current?.getBoundingClientRect() ?? null;
        setAnimate(true);
        setMoved(true);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [moved]);

  // FLIP: the card is now in the slot; play it in from where it was
  useLayoutEffect(() => {
    if (!animate || !from.current || !mover.current) return;
    const to = mover.current.getBoundingClientRect();
    const dx = from.current.left - to.left;
    const dy = from.current.top - to.top;
    mover.current.animate([{ transform: `translate(${dx}px, ${dy}px) rotate(3deg)` }, { transform: "translate(0, 0) rotate(3deg)" }], {
      duration: 700,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    });
    chip.current?.animate([{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], {
      duration: 300,
      delay: 700,
      easing: "ease-out",
      fill: "backwards",
    });
    setAnimate(false);
  }, [animate]);

  const llm = (
    <div ref={mover} className="relative z-10 rotate-3 rounded-xl border-2 border-gj-ink bg-white px-4 py-3.5 shadow-[4px_5px_0_var(--color-gj-ink)]">
      <div className="text-[15px] font-semibold leading-snug text-gj-ink">ML Engineer, LLM apps</div>
      <div className="mt-0.5 text-[13px] text-gj-ink/65">Lumen Labs · Remote</div>
      {moved && (
        <div className="mt-3">
          <span ref={chip} className="inline-block">
            <Chip tone="navy">12 prep questions</Chip>
          </span>
        </div>
      )}
    </div>
  );

  return (
    <section id="features" className="gj-container pb-[var(--section-y)] pt-24">
      <h2 className="gj-h2 max-w-lg">Then it helps you apply.</h2>
      <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-gj-ink/75">
        Every job you save moves from applied to offer, with what you need at each step.
      </p>

      {phone && <PhoneJourney />}
      <div
        ref={board}
        className={`mt-10 grid gap-x-4 gap-y-3 md:grid-rows-[auto_auto] ${COLS}`}
        hidden={phone || undefined}
      >
        <p className="sr-only">
          An example tracker. Applied: Python Developer at Medina Soft, 87 match, cover letter attached. Interview: ML Engineer, LLM apps at
          Lumen Labs, with 12 prep questions; Junior AI Engineer at Kite Analytics, 12 prep questions, interview Thursday at 10:00, follow-up
          sent. Offer: Junior ML Engineer at Olive Labs, reply by Friday.
        </p>
        {/* Applied */}
        <Column name="Applied" className="md:col-start-1 md:row-start-1">
          <Card role="Python Developer" meta="Medina Soft · Sfax">
            <span className="text-[13px] font-semibold tabular-nums text-[#15803d]">87 match</span>
            <Chip tone="orange">Cover letter attached</Chip>
          </Card>
          {!moved && llm}
        </Column>
        <p className="mb-6 px-1 text-[15px] leading-relaxed text-gj-ink/75 md:col-start-1 md:row-start-2 md:mb-0 md:mt-3">
          <span className="mr-2 font-mono text-[13px] font-semibold text-gj-accent">01</span>
          {CAPTIONS[0]}
        </p>

        {/* Interview */}
        <Column name="Interview" className="md:col-start-2 md:row-start-1">
          {moved ? (
            llm
          ) : (
            <div aria-hidden className="rounded-xl border-2 border-dashed border-gj-ink/25 px-4 py-3.5">
              {/* same height as the card that lands here */}
              <div className="invisible">
                <div className="text-[15px] leading-snug">x</div>
                <div className="mt-0.5 text-[13px]">x</div>
                <div className="mt-3">
                  <Chip tone="navy">x</Chip>
                </div>
              </div>
            </div>
          )}
          <Card role="Junior AI Engineer" meta="Kite Analytics · Moved 2 days ago">
            <Chip tone="navy">12 prep questions</Chip>
            <span className="text-[13px] text-gj-ink/70">Thu 10:00 · follow up sent</span>
          </Card>
        </Column>
        <p className="mb-6 px-1 text-[15px] leading-relaxed text-gj-ink/75 md:col-start-2 md:row-start-2 md:mb-0 md:mt-3">
          <span className="mr-2 font-mono text-[13px] font-semibold text-gj-accent">02</span>
          {CAPTIONS[1]}
        </p>

        {/* Offer */}
        <Column name="Offer" sage className="md:col-start-3 md:row-start-1">
          <Card role="Junior ML Engineer" meta="Olive Labs · Tunis">
            <span className="text-[13px] font-semibold text-gj-ink">Reply by Friday</span>
          </Card>
        </Column>
        <p className="px-1 text-[15px] leading-relaxed text-gj-ink/75 md:col-start-3 md:row-start-2 md:mt-3">
          <span className="mr-2 font-mono text-[13px] font-semibold text-gj-accent">03</span>
          {CAPTIONS[2]}
        </p>
      </div>

      <a
        href="/register"
        className="mt-10 inline-flex h-14 max-sm:h-[60px] max-sm:text-[18px] items-center justify-center rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)] max-sm:w-full"
      >
        Try it on your resume
      </a>
    </section>
  );
}
