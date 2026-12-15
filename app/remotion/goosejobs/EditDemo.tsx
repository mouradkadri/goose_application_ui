import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, clamp01, lerp, prog } from "./lib/anim";

// ─────────────────────────────────────────────────────────────
// "The goose edits your resume" for the landing page's tailoring section.
// The goose strikes out a weak bullet, the job's skills fly in as the new
// bullet is written, FAISS and Docker are traced back to the Projects section
// of the same resume, REST APIs is left out because the resume doesn't have it,
// the match goes 62 → 88, then the cover letter starts.
// Matches the generator's rule: never invent skills (job_finder/services/generation.py).
// Two layouts: wide (desktop) and tall (phones). Fictional resume and company.
// ─────────────────────────────────────────────────────────────

export type EditLayout = "wide" | "tall";
export const EDIT = { fps: 30, frames: 450, still: 425, wide: { w: 1280, h: 800 }, tall: { w: 720, h: 1200 } } as const;

const INK = "#1a1712";
const PAPER = "#fbf9f4";
const CREAM = "#fbeed3";
const TEAL = "#a2bab3";
const TEAL_SOFT = "#dde7e3";
const MUTED = "#6e6555";
const RED = "#d2463a";
const GOOD = "#2f8a55";
const DISPLAY = "var(--font-display), var(--font-sans), sans-serif";
const SANS = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";
const SERIF = "var(--font-fraunces), Georgia, 'Times New Roman', serif";

type Box = { x: number; y: number; w: number; h: number };
const LAYOUT: Record<EditLayout, { job: Box; paper: Box; letter: Box; cols: number; chipsTop: number; text: number }> = {
  wide: { job: { x: 40, y: 48, w: 390, h: 392 }, paper: { x: 466, y: 40, w: 774, h: 520 }, letter: { x: 40, y: 596, w: 1200, h: 168 }, cols: 2, chipsTop: 180, text: 23 },
  tall: { job: { x: 28, y: 28, w: 664, h: 318 }, paper: { x: 28, y: 374, w: 664, h: 600 }, letter: { x: 28, y: 1000, w: 664, h: 192 }, cols: 3, chipsTop: 170, text: 25 },
};

const CHIPS = ["Python", "RAG", "FAISS", "Docker", "REST APIs"] as const;
const BEFORE = "• Made a chatbot for my final-year project using Python.";
const AFTER: { t: string; k?: (typeof CHIPS)[number] }[] = [
  { t: "• Built a " },
  { t: "Python", k: "Python" },
  { t: " chatbot for my final-year project that answers questions from course documents using " },
  { t: "RAG", k: "RAG" },
  { t: " and a " },
  { t: "FAISS", k: "FAISS" },
  { t: " vector index, packaged with " },
  { t: "Docker", k: "Docker" },
  { t: " for the demo." },
];
const LETTER = "Dear Kite Analytics team, I'm applying for the Junior AI Engineer role in Tunis. For my final-year project I built a retrieval chatbot in Python with a FAISS index and shipped it in Docker…";
const GAIN: Record<string, number> = { Python: 4, RAG: 8, FAISS: 8, Docker: 6 }; // 62 → 88

// timing
const T = { jobIn: 0, paperIn: 8, strike: 34, strikeDur: 30, beforeOut: 66, type: 80, typeDur: 115, restOut: 204, bubble: 214, letter: 236, letterType: 250, letterDur: 110, fade: 430 };
const TOTAL = AFTER.reduce((n, s) => n + s.t.length, 0);
/** frame at which each keyword is fully typed */
const LANDS: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let n = 0;
  for (const s of AFTER) {
    n += s.t.length;
    if (s.k) out[s.k] = Math.round(T.type + (n / TOTAL) * T.typeDur);
  }
  return out;
})();
const FLIGHT = 16;

const sticker = (r = 18, sh = 6): React.CSSProperties => ({ border: `3px solid ${INK}`, borderRadius: r, boxShadow: `${sh}px ${sh + 1}px 0 ${INK}` });

function chipBox(L: (typeof LAYOUT)[EditLayout], i: number): Box {
  const pad = 24;
  const gap = 12;
  const w = (L.job.w - pad * 2 - gap * (L.cols - 1)) / L.cols;
  const h = 50;
  const c = i % L.cols;
  const r = Math.floor(i / L.cols);
  return { x: L.job.x + pad + c * (w + gap), y: L.job.y + L.chipsTop + r * (h + gap), w, h };
}

const GooseHead: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: 999, overflow: "hidden", border: `4px solid ${INK}`, background: TEAL, boxShadow: `4px 6px 0 ${INK}` }}>
    <Img src={staticFile("goose-head.png")} style={{ width: "100%", height: "100%", display: "block" }} />
  </div>
);

const Pen: React.FC = () => (
  <svg width="120" height="34" viewBox="0 0 120 34" style={{ display: "block", overflow: "visible" }}>
    <path d="M6 17 L24 6 H108 Q116 6 116 17 Q116 28 108 28 H24 Z" fill={RED} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M6 17 L24 6 V28 Z" fill={CREAM} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M6 17 L12 13.4 V20.6 Z" fill={INK} />
    <path d="M84 6 V28" stroke={INK} strokeWidth="3" />
  </svg>
);

export const EditDemo: React.FC<{ layout?: EditLayout }> = ({ layout = "wide" }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const L = LAYOUT[layout];
  const P = L.paper;
  const fs = L.text;

  const jobIn = spring({ frame: f - T.jobIn, fps, config: { damping: 16, stiffness: 140 } });
  const paperIn = spring({ frame: f - T.paperIn, fps, config: { damping: 16, stiffness: 140 } });
  const fade = 1 - prog(f, T.fade, 20, EASE.inOut);

  // score: 62 plus each keyword's gain once it lands
  const score = Math.round(62 + Object.entries(LANDS).reduce((n, [k, at]) => n + GAIN[k] * prog(f, at, 8), 0));
  const lastLand = Math.max(-99, ...Object.values(LANDS).filter((at) => f >= at));
  const scoreBump = f >= lastLand && f < lastLand + 14 ? 1 + 0.12 * Math.sin(((f - lastLand) / 14) * Math.PI) : 1;
  const scoreColor = score >= 85 ? GOOD : score >= 72 ? "#b7791f" : MUTED;

  // strike + rewrite
  const strike = prog(f, T.strike, T.strikeDur, EASE.inOut);
  const beforeOut = prog(f, T.beforeOut, 10, EASE.inOut);
  const typedN = Math.round(prog(f, T.type, T.typeDur, EASE.linear) * TOTAL);

  // goose: rides the pen while striking, then sits at the paper's corner
  const lineY = P.y + 170; // middle of the first bullet line
  const tipX = P.x + 32 + strike * Math.min(600, P.w - 120);
  const parked = layout === "wide" ? { x: P.x + P.w - 150, y: P.y + P.h - 124 } : { x: P.x + P.w - 140, y: P.y + P.h - 250 };
  const toPark = prog(f, T.beforeOut, 18, EASE.inOut);
  const gooseIn = spring({ frame: f - (T.strike - 12), fps, config: { damping: 12, stiffness: 160 } });
  const gx = lerp(tipX + 10, parked.x, toPark);
  const gy = lerp(lineY + 20, parked.y, toPark) + Math.sin(f / 4) * (f > T.type && f < T.type + T.typeDur ? 3 : 1.5);
  const writing = f >= T.type && f < T.type + T.typeDur;
  const penWiggle = writing ? Math.sin(f / 2.2) * 6 : 0;

  // proof: FAISS + Docker traced back to Projects
  const proofP = prog(f, LANDS.Docker + 6, 16);
  const bubble = spring({ frame: f - T.bubble, fps, config: { damping: 11, stiffness: 170 } });
  const restOut = prog(f, T.restOut, 12);

  const letterIn = spring({ frame: f - T.letter, fps, config: { damping: 16, stiffness: 130 } });
  const letterN = Math.round(prog(f, T.letterType, T.letterDur, EASE.linear) * LETTER.length);

  // rendering the typed bullet with keyword marks
  let left = typedN;
  const typed = AFTER.map((s, i) => {
    if (left <= 0) return null;
    const part = s.t.slice(0, left);
    left -= s.t.length;
    if (!s.k) return <span key={i}>{part}</span>;
    const pop = spring({ frame: f - LANDS[s.k], fps, config: { damping: 9, stiffness: 260 } });
    const done = part.length === s.t.length;
    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          background: done ? TEAL_SOFT : "transparent",
          border: done ? `2px solid ${INK}` : "2px solid transparent",
          borderRadius: 8,
          padding: "0 6px",
          margin: "0 1px",
          fontWeight: 600,
          transform: done ? `scale(${0.8 + 0.2 * pop}) rotate(${(1 - pop) * -6}deg)` : undefined,
        }}
      >
        {part}
      </span>
    );
  });

  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: SANS, color: INK, opacity: fade }}>
      {/* the job */}
      <div style={{ position: "absolute", left: L.job.x, top: L.job.y, width: L.job.w, height: L.job.h, background: "#fff", ...sticker(20), transform: `translateY(${(1 - jobIn) * 40}px)`, opacity: clamp01(jobIn * 1.5), boxSizing: "border-box", padding: 24 }}>
        <div style={{ fontSize: 18, color: MUTED, fontWeight: 600 }}>The job</div>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: layout === "wide" ? 32 : 34, letterSpacing: "-0.02em", marginTop: 6 }}>Junior AI Engineer</div>
        <div style={{ fontSize: 19, color: MUTED, marginTop: 2 }}>Kite Analytics, Tunis</div>
        <div style={{ position: "absolute", left: 24, top: L.chipsTop - 32, fontSize: 18, fontWeight: 600 }}>They ask for</div>
      </div>
      {CHIPS.map((c, i) => {
        const b = chipBox(L, i);
        const used = c in LANDS;
        const landed = used && f >= LANDS[c];
        const check = used ? spring({ frame: f - LANDS[c], fps, config: { damping: 10, stiffness: 220 } }) : 0;
        return (
          <div
            key={c}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y + (1 - jobIn) * 40,
              width: b.w,
              height: b.h,
              borderRadius: 12,
              border: `2.5px solid ${INK}`,
              background: landed ? TEAL : !used && restOut > 0 ? "#efe9dc" : TEAL_SOFT,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontSize: 20,
              fontWeight: 600,
              color: !used && restOut > 0 ? MUTED : INK,
              opacity: clamp01(jobIn * 1.5),
            }}
          >
            {landed && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" style={{ transform: `scale(${check})` }}>
                <path d="M4.2 12.6c1.7 1.3 3.2 2.9 4.5 4.9C11.4 11.7 15 7.4 20.2 4.6" />
              </svg>
            )}
            <span style={{ textDecoration: !used && restOut > 0.5 ? "line-through" : "none" }}>{c}</span>
            {!used && restOut > 0 && (
              <div
                style={{
                  position: "absolute",
                  left: layout === "wide" ? b.w + 10 : -4,
                  top: layout === "wide" ? 4 : b.h + 8,
                  width: layout === "wide" ? 150 : 260,
                  fontSize: 15,
                  lineHeight: 1.25,
                  fontWeight: 600,
                  color: RED,
                  opacity: restOut,
                  transform: `translateY(${(1 - restOut) * 6}px)`,
                }}
              >
                Not in your resume, so it&apos;s left out
              </div>
            )}
          </div>
        );
      })}

      {/* the resume */}
      <div style={{ position: "absolute", left: P.x, top: P.y, width: P.w, height: P.h, background: "#fff", ...sticker(20, 8), transform: `translateY(${(1 - paperIn) * 50}px)`, opacity: clamp01(paperIn * 1.5), boxSizing: "border-box", padding: "26px 32px" }}>
        <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 30, letterSpacing: "-0.02em" }}>Amira Ben Salah</div>
        <div style={{ fontSize: 18, color: MUTED, marginTop: 2 }}>Junior developer, Tunis</div>
        <div style={{ height: 3, background: INK, borderRadius: 2, marginTop: 16, opacity: 0.85 }} />
        <div style={{ fontSize: 17, fontWeight: 700, color: MUTED, marginTop: 18 }}>Experience</div>
        <div style={{ position: "relative", marginTop: 10, fontSize: fs, lineHeight: 1.55, minHeight: fs * 1.55 * 4 }}>
          {beforeOut < 1 && (
            <div style={{ position: "absolute", inset: 0, opacity: 1 - beforeOut, transform: `translateY(${-beforeOut * 14}px)` }}>
              <span
                style={{
                  color: strike > 0 ? MUTED : INK,
                  backgroundImage: `linear-gradient(${RED}, ${RED})`,
                  backgroundRepeat: "no-repeat",
                  backgroundSize: `${strike * 100}% 4px`,
                  backgroundPosition: "0 58%",
                  boxDecorationBreak: "clone",
                  WebkitBoxDecorationBreak: "clone",
                }}
              >
                {BEFORE}
              </span>
            </div>
          )}
          {f >= T.type && <div style={{ position: "absolute", inset: 0 }}>{typed}</div>}
        </div>
        <div style={{ position: "absolute", left: 32, right: 32, bottom: 30 }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: MUTED }}>Projects</div>
          <div style={{ marginTop: 8, fontSize: layout === "wide" ? fs - 2 : fs - 5, color: MUTED }}>
            Document Q&amp;A bot: Python,{" "}
            {["FAISS index", "Docker demo"].map((w, i) => {
              const at = i === 0 ? LANDS.FAISS : LANDS.Docker;
              const on = f >= at;
              return (
                <React.Fragment key={w}>
                  <span style={{ background: on ? TEAL_SOFT : "transparent", color: on ? INK : MUTED, fontWeight: on ? 600 : 400, borderRadius: 6, padding: "0 4px", border: on ? `2px dashed ${INK}` : "2px solid transparent" }}>{w}</span>
                  {i === 0 ? ", " : ""}
                </React.Fragment>
              );
            })}
          </div>
        </div>
        {/* proof note */}
        {proofP > 0 && (
          <div
            style={{
              position: "absolute",
              ...(layout === "wide" ? { right: 210 } : { left: 32 }),
              bottom: 96,
              padding: "6px 12px",
              background: CREAM,
              ...sticker(10, 3),
              fontSize: 16,
              fontWeight: 700,
              transform: `rotate(-2deg) scale(${0.85 + 0.15 * proofP})`,
              opacity: proofP,
              whiteSpace: "nowrap",
            }}
          >
            FAISS and Docker come from here ↓
          </div>
        )}
        {/* match score */}
        <div style={{ position: "absolute", right: 26, top: 22, textAlign: "center", transform: `scale(${scoreBump}) rotate(3deg)` }}>
          <div style={{ width: 92, height: 92, borderRadius: 999, background: scoreColor, border: `3px solid ${INK}`, boxShadow: `3px 4px 0 ${INK}`, display: "grid", placeItems: "center", color: "#fff", fontFamily: DISPLAY, fontWeight: 800, fontSize: 38 }}>
            {score}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: MUTED, marginTop: 6 }}>match</div>
        </div>
      </div>

      {/* skills flying from the job into the bullet */}
      {CHIPS.filter((c) => c in LANDS).map((c, i) => {
        const land = LANDS[c];
        if (f < land - FLIGHT || f > land + 2) return null;
        const p = prog(f, land - FLIGHT, FLIGHT, EASE.inOut);
        const b = chipBox(L, CHIPS.indexOf(c));
        const tx = P.x + 80 + ((i * 170) % (P.w - 260));
        const ty = P.y + 168 + Math.min(i, 3) * fs * 1.55 * (layout === "wide" ? 0.8 : 1);
        const x = lerp(b.x + b.w / 2, tx, p);
        const y = lerp(b.y + b.h / 2, ty, p) - Math.sin(p * Math.PI) * 90;
        return (
          <div key={c} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${Math.sin(p * Math.PI) * -12}deg) scale(${1 + Math.sin(p * Math.PI) * 0.15})`, padding: "6px 14px", borderRadius: 10, background: TEAL, border: `2.5px solid ${INK}`, boxShadow: `3px 4px 0 ${INK}`, fontSize: 20, fontWeight: 700, opacity: 1 - prog(f, land - 3, 5) }}>
            {c}
          </div>
        );
      })}

      {/* the cover letter: an empty slot until the resume is done, then it fills in */}
      <div
        style={{
          position: "absolute",
          left: L.letter.x,
          top: L.letter.y,
          width: L.letter.w,
          height: L.letter.h,
          boxSizing: "border-box",
          padding: "20px 28px",
          borderRadius: 18,
          ...(f >= T.letter
            ? { background: CREAM, border: `3px solid ${INK}`, boxShadow: `6px 7px 0 ${INK}`, transform: `scale(${0.96 + 0.04 * letterIn}) rotate(${(1 - letterIn) * 1.5 - 0.4}deg)` }
            : { border: `3px dashed rgba(26,23,18,0.28)`, opacity: clamp01(paperIn) }),
        }}
      >
        <div style={{ fontSize: 17, fontWeight: 700, color: MUTED }}>{f >= T.letter ? "Cover letter, first lines" : "Cover letter: written once your resume fits the job"}</div>
        {f >= T.letter && (
          <div style={{ fontFamily: SERIF, fontSize: layout === "wide" ? 23 : 22, lineHeight: 1.5, marginTop: 8 }}>
            {LETTER.slice(0, letterN)}
            {letterN < LETTER.length && <span style={{ display: "inline-block", width: 3, height: "1em", background: INK, verticalAlign: "-0.15em", marginLeft: 2, opacity: Math.floor(f / 8) % 2 ? 1 : 0.2 }} />}
          </div>
        )}
      </div>

      {/* the goose with its red pen */}
      {f >= T.strike - 12 && (
        <div style={{ position: "absolute", left: gx, top: gy, transform: `scale(${gooseIn})`, transformOrigin: "50% 100%" }}>
          <div style={{ transform: `rotate(${Math.sin(f / 9) * 4 + (writing ? Math.sin(f / 3) * 3 : 0)}deg)` }}>
            <GooseHead size={layout === "wide" ? 104 : 96} />
          </div>
          <div style={{ position: "absolute", left: -26, top: -6, transform: `rotate(${35 + penWiggle}deg)`, transformOrigin: "60px 17px" }}>
            <Pen />
          </div>
          {bubble > 0.02 && f < T.letter + 20 && (
            <div
              style={{
                position: "absolute",
                ...(layout === "wide" ? { right: -6, top: -66 } : { right: 108, top: 26 }),
                padding: "8px 14px",
                background: "#fff",
                ...sticker(12, 4),
                fontFamily: DISPLAY,
                fontWeight: 800,
                fontSize: 22,
                whiteSpace: "nowrap",
                transform: `scale(${bubble}) rotate(-3deg)`,
                transformOrigin: layout === "wide" ? "90% 100%" : "100% 50%",
                opacity: 1 - prog(f, T.letter + 8, 10),
              }}
            >
              No made-up skills.
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
