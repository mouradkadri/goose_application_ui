import React from "react";
import { AbsoluteFill, Img, interpolate, interpolateColors, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { EASE, clamp01, lerp, prog } from "./lib/anim";

// ─────────────────────────────────────────────────────────────
// "The goose's night shift" for the landing page's daily-digest section.
// 1:00 AM: the goose judges new jobs one by one, stamps a score on each,
// keeps the good ones in an envelope and tosses the rest (too senior,
// wrong field, which is what the real ranking demotes).
// Dawn: the clock runs to 7:30 and the envelope becomes the morning email.
// Sticker style of the landing page; fictional companies.
// ─────────────────────────────────────────────────────────────

export const NIGHT = { w: 1000, h: 800, fps: 30, frames: 390 } as const;
/** Still for reduced motion: the morning email, fully in. */
export const NIGHT_STILL = 330;

const INK = "#1a1712";
const PAPER = "#fbf9f4";
const CREAM = "#fbeed3";
const TEAL = "#a2bab3";
const ORANGE = "#da7f4b";
const GOOD = "#2f8a55";
const BAD = "#c4473a";
const NIGHT_SKY = "#222a3b";
const DAWN_SKY = "#f6cf9f";

const DISPLAY = "var(--font-display), var(--font-sans), sans-serif";
const SANS = "var(--font-sans), ui-sans-serif, system-ui, sans-serif";
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Job = { title: string; co: string; place: string; score: number; why?: string; logo: string; tint: string };
const JOBS: Job[] = [
  { title: "Junior AI Engineer", co: "Kite Analytics", place: "Tunis", score: 92, logo: "K", tint: "#14B8A6" },
  { title: "Staff ML Engineer", co: "Orbital", place: "Remote", score: 34, why: "Too senior", logo: "O", tint: "#475569" },
  { title: "ML Engineer, LLM apps", co: "Lumen Labs", place: "Remote", score: 90, logo: "L", tint: "#F5A524" },
  { title: "Growth Marketing Lead", co: "Parcel", place: "Remote", score: 21, why: "Not your field", logo: "P", tint: "#EF5A4C" },
  { title: "Full-stack Developer", co: "Verde", place: "Tunis", score: 88, logo: "V", tint: "#22A55B" },
];
const KEPT = JOBS.filter((j) => !j.why);

// timing (frames)
const SLOT = 30;
const FIRST = 18;
const cardAt = (i: number) => FIRST + i * SLOT;
const ARRIVE = 13; // fly-in length
const STAMP = 17; // stamp lands, relative to card start
const LEAVE = 30; // starts leaving
const NIGHT_END = cardAt(JOBS.length - 1) + LEAVE + 14; // ~180
const DAWN = { start: NIGHT_END - 6, end: NIGHT_END + 44 };
const ENVELOPE_OFF = NIGHT_END + 4;
const MAIL_IN = DAWN.end - 16;
const FADE = NIGHT.frames - 22;

// layout
const GOOSE = { x: 225, y: 330, size: 190 };
const STAGE = { x: 410, y: 262, w: 540, h: 150 };
const ENV = { x: 120, y: 560, w: 210, h: 140 };

const sticker = (radius = 18, shadow = 6): React.CSSProperties => ({
  border: `3px solid ${INK}`,
  borderRadius: radius,
  boxShadow: `${shadow}px ${shadow + 1}px 0 ${INK}`,
});

/** Clock reading for the frame: 1:00 → ~4:40 during the night, then fast to 7:30 at dawn. */
function clockMinutes(f: number) {
  const night = lerp(60, 280, prog(f, 0, NIGHT_END, EASE.linear));
  const dawn = prog(f, DAWN.start, DAWN.end - DAWN.start, EASE.inOut);
  return Math.round(lerp(night, 450, dawn));
}
const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")} AM`;

const Stars: React.FC<{ f: number; o: number }> = ({ f, o }) => {
  const pts = [
    [90, 150], [340, 70], [520, 130], [610, 60], [770, 170], [880, 250], [450, 210], [700, 110], [930, 70], [160, 240], [300, 190],
  ];
  return (
    <>
      {pts.map(([x, y], i) => {
        const tw = 0.55 + 0.45 * Math.sin(f / (6 + (i % 4)) + i * 1.7);
        const s = i % 3 === 0 ? 7 : 4;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: 9, background: CREAM, opacity: o * tw }} />;
      })}
    </>
  );
};

const Logo: React.FC<{ j: Job; size: number }> = ({ j, size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.28,
      background: j.tint,
      border: `2.5px solid ${INK}`,
      color: "#fff",
      display: "grid",
      placeItems: "center",
      fontFamily: DISPLAY,
      fontWeight: 800,
      fontSize: size * 0.46,
      flexShrink: 0,
    }}
  >
    {j.logo}
  </div>
);

const JobCard: React.FC<{ j: Job }> = ({ j }) => (
  <div style={{ width: STAGE.w, height: STAGE.h, background: "#fff", ...sticker(20), display: "flex", alignItems: "center", gap: 22, padding: "0 30px", boxSizing: "border-box" }}>
    <Logo j={j} size={72} />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: 32, letterSpacing: "-0.02em", color: INK, whiteSpace: "nowrap" }}>{j.title}</div>
      <div style={{ fontFamily: SANS, fontSize: 22, color: "#6e6555", marginTop: 6 }}>
        {j.co}, {j.place}
      </div>
    </div>
  </div>
);

/** Round rubber stamp with the score; bad ones get the reason underneath. */
const Stamp: React.FC<{ j: Job; p: number }> = ({ j, p }) => {
  const ok = !j.why;
  const color = ok ? GOOD : BAD;
  const scale = lerp(2.4, 1, p);
  return (
    <div style={{ position: "absolute", right: -26, top: -40, transform: `rotate(${ok ? -12 : 10}deg) scale(${scale})`, opacity: clamp01(p * 2), display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: 104,
          height: 104,
          borderRadius: 999,
          background: color,
          border: `3px solid ${INK}`,
          boxShadow: `4px 5px 0 ${INK}`,
          display: "grid",
          placeItems: "center",
          color: "#fff",
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 44,
        }}
      >
        {j.score}
      </div>
      {!ok && (
        <div style={{ marginTop: 8, padding: "5px 12px", background: "#fff", border: `2.5px solid ${BAD}`, borderRadius: 8, color: BAD, fontFamily: SANS, fontWeight: 600, fontSize: 19, whiteSpace: "nowrap" }}>
          {j.why}
        </div>
      )}
    </div>
  );
};

export const NightShiftDemo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  const dawn = prog(f, DAWN.start, DAWN.end - DAWN.start, EASE.inOut);
  const sky = interpolateColors(dawn, [0, 0.55, 1], [NIGHT_SKY, DAWN_SKY, PAPER]);
  const nightO = 1 - clamp01(dawn * 1.6);
  const fade = 1 - prog(f, FADE, 20, EASE.inOut);

  // goose: idle bob, nod at each stamp, sleepy → awake in the morning
  let nod = 0;
  JOBS.forEach((_, i) => {
    const s = cardAt(i) + STAMP;
    if (f >= s - 6 && f < s + 14) nod = interpolate(f, [s - 6, s, s + 14], [0, 1, 0], { ...CLAMP, easing: EASE.inOut });
  });
  const bob = Math.sin(f / 9) * 4;
  const gooseOut = prog(f, MAIL_IN - 8, 18, EASE.inOut); // slides off as the email comes up
  const gooseX = GOOSE.x + nod * 26 - gooseOut * 420;
  const gooseRot = -4 + nod * 14 + Math.sin(f / 13) * 2;

  // envelope fills, then seals and flies off
  const kept = JOBS.filter((j, i) => !j.why && f >= cardAt(i) + LEAVE + 12).length;
  const seal = prog(f, ENVELOPE_OFF - 8, 10, EASE.inOut);
  const fly = prog(f, ENVELOPE_OFF + 2, 22, EASE.inOut);
  const envX = lerp(ENV.x, 1150, fly);
  const envY = lerp(ENV.y, -260, fly) - Math.sin(fly * Math.PI) * 120;

  // clock
  const mins = clockMinutes(f);
  const morning = f >= DAWN.end - 10;
  const clockPop = morning ? 0.86 + 0.14 * spring({ frame: f - (DAWN.end - 10), fps, config: { damping: 7, stiffness: 220 } }) : 1;

  // morning mail
  const mail = spring({ frame: f - MAIL_IN, fps, config: { damping: 15, stiffness: 120 } });
  const peek = spring({ frame: f - (MAIL_IN + 34), fps, config: { damping: 10, stiffness: 160 } });

  return (
    <AbsoluteFill style={{ background: sky, overflow: "hidden", opacity: fade, fontFamily: SANS }}>
      {/* night sky */}
      <Stars f={f} o={nightO} />
      <div style={{ position: "absolute", left: 830, top: 60, width: 86, height: 86, borderRadius: 999, background: CREAM, opacity: nightO, boxShadow: `inset -22px -6px 0 ${"#e9d3a6"}` }} />
      {/* rising sun */}
      <div
        style={{
          position: "absolute",
          left: 760,
          top: lerp(820, 36, prog(f, DAWN.start, 40, EASE.out)),
          width: 120,
          height: 120,
          borderRadius: 999,
          background: ORANGE,
          border: `3px solid ${INK}`,
          opacity: clamp01(dawn * 2) * (1 - prog(f, MAIL_IN + 24, 18, EASE.inOut)),
        }}
      />
      {/* desk */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 520, height: 300, background: "#2c3447", borderTop: `3px solid ${INK}`, opacity: nightO }} />

      {/* clock sticker */}
      <div
        style={{
          position: "absolute",
          left: 44,
          top: 40,
          padding: "12px 22px",
          background: morning ? "#fff" : CREAM,
          ...sticker(14, 5),
          fontFamily: DISPLAY,
          fontWeight: 800,
          fontSize: 34,
          color: INK,
          fontVariantNumeric: "tabular-nums",
          transform: `scale(${clockPop}) rotate(-3deg)`,
          transformOrigin: "left center",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <span style={{ fontSize: 30 }}>{morning ? "☀" : "☾"}</span>
        {fmt(mins)}
      </div>

      {/* lamp glow behind the goose */}
      <div
        style={{
          position: "absolute",
          left: GOOSE.x - 210,
          top: GOOSE.y - 210,
          width: 420,
          height: 420,
          borderRadius: 999,
          background: "radial-gradient(circle, rgba(251,238,211,0.45) 0%, rgba(251,238,211,0) 65%)",
          opacity: nightO,
        }}
      />

      {/* the goose, on the night shift with its magnifying glass (public/goose/faq-search.webp).
          Same 190px ink-ringed sticker as before; the art's own teal circle spans its full width
          and is centred 40.9% down, so at 183px wide it fills the ring's inside and the tie hangs
          over the ring. The dawn goose that says "Morning!" stays the plain head. */}
      <div
        style={{
          position: "absolute",
          left: gooseX - GOOSE.size / 2,
          top: GOOSE.y - GOOSE.size / 2 + bob,
          width: GOOSE.size,
          height: GOOSE.size,
          transform: `rotate(${gooseRot}deg)`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: 999, border: `4px solid ${INK}`, boxShadow: `6px 8px 0 ${INK}`, background: TEAL }} />
        <Img
          src={staticFile("goose/faq-search.webp")}
          style={{ position: "absolute", left: 3.5, top: 5.3, width: 183, height: 183 * (512 / 427), display: "block" }}
        />
      </div>

      {/* envelope */}
      {fly < 1 && (
        <div style={{ position: "absolute", left: envX, top: envY, width: ENV.w, height: ENV.h, transform: `rotate(${-6 + fly * 30}deg)` }}>
          <div style={{ position: "absolute", inset: 0, background: CREAM, ...sticker(12, 6) }} />
          {/* flap: open (up) at night, closes to seal */}
          <svg width={ENV.w} height={ENV.h} viewBox={`0 0 ${ENV.w} ${ENV.h}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <path d={`M6 ${ENV.h - 6} L${ENV.w / 2} ${ENV.h * 0.42} L${ENV.w - 6} ${ENV.h - 6}`} fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path
              d={`M4 4 L${ENV.w / 2} ${lerp(-ENV.h * 0.55, ENV.h * 0.55, seal)} L${ENV.w - 4} 4 Z`}
              fill={seal > 0.5 ? CREAM : "#f2dfb8"}
              stroke={INK}
              strokeWidth={3}
              strokeLinejoin="round"
            />
          </svg>
          {kept > 0 && (
            <div
              style={{
                position: "absolute",
                right: -16,
                top: -16,
                width: 50,
                height: 50,
                borderRadius: 999,
                background: ORANGE,
                border: `3px solid ${INK}`,
                display: "grid",
                placeItems: "center",
                color: "#fff",
                fontFamily: DISPLAY,
                fontWeight: 800,
                fontSize: 26,
                transform: `scale(${spring({ frame: f - (cardAt(JOBS.indexOf(KEPT[kept - 1])) + LEAVE + 12), fps, config: { damping: 8, stiffness: 240 } })})`,
              }}
            >
              {kept}
            </div>
          )}
        </div>
      )}

      {/* job cards on the night shift */}
      {JOBS.map((j, i) => {
        const s = cardAt(i);
        if (f < s || f > s + LEAVE + 24) return null;
        const inP = prog(f, s, ARRIVE, EASE.out);
        const stampP = prog(f, s + STAMP, 7, EASE.out);
        const out = prog(f, s + LEAVE, 16, EASE.inOut);
        const ok = !j.why;
        let x = lerp(1060, STAGE.x, inP);
        let y = STAGE.y;
        let rot = lerp(8, 0, inP);
        let scale = 1;
        if (out > 0) {
          if (ok) {
            // into the envelope
            x = lerp(STAGE.x, ENV.x + (ENV.w - STAGE.w * 0.32) / 2, out);
            y = lerp(STAGE.y, ENV.y + 36, out) + Math.sin(out * Math.PI) * 40;
            scale = lerp(1, 0.32, out);
            rot = -8 * out;
          } else {
            // tossed off the bottom
            x = STAGE.x + out * 260;
            y = STAGE.y + out * out * 760;
            rot = out * 38;
          }
        }
        // stamp impact shake
        const shake = f >= s + STAMP && f < s + STAMP + 6 ? Math.sin((f - s - STAMP) * 3) * 4 : 0;
        return (
          <div key={j.title} style={{ position: "absolute", left: x, top: y + shake, transform: `rotate(${rot}deg) scale(${scale})`, transformOrigin: "left top", opacity: ok ? 1 - prog(f, s + LEAVE + 10, 6) : 1 }}>
            <JobCard j={j} />
            {f >= s + STAMP && <Stamp j={j} p={stampP} />}
          </div>
        );
      })}

      {/* morning: the email */}
      {f >= MAIL_IN && (
        <div
          style={{
            position: "absolute",
            left: 120,
            right: 120,
            top: 150,
            transform: `translateY(${(1 - mail) * 700}px) rotate(${(1 - mail) * -6 - 1}deg)`,
          }}
        >
          {/* goose peeks over the email */}
          <div style={{ position: "absolute", right: 70, top: lerp(40, -92, peek), width: 110, height: 110, borderRadius: 999, overflow: "hidden", border: `4px solid ${INK}`, background: TEAL }}>
            <Img src={staticFile("goose-head.png")} style={{ width: "100%", height: "100%", display: "block" }} />
          </div>
          {peek > 0.5 && (
            <div
              style={{
                position: "absolute",
                right: 196,
                top: -82,
                padding: "8px 16px",
                background: "#fff",
                ...sticker(12, 4),
                fontFamily: DISPLAY,
                fontWeight: 800,
                fontSize: 24,
                color: INK,
                transform: `scale(${clamp01((peek - 0.5) * 2)}) rotate(-4deg)`,
                transformOrigin: "right bottom",
              }}
            >
              Morning!
            </div>
          )}
          <div style={{ position: "relative", background: "#fff", ...sticker(22, 8), padding: "26px 32px 30px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 20, color: "#6e6555" }}>
              <div style={{ width: 44, height: 44, borderRadius: 999, overflow: "hidden", border: `2.5px solid ${INK}`, background: TEAL, flexShrink: 0 }}>
                <Img src={staticFile("goose-head.png")} style={{ width: "100%", height: "100%", display: "block" }} />
              </div>
              <span>
                <b style={{ color: INK }}>GooseJobs</b> to you
              </span>
              <span style={{ marginLeft: "auto" }}>7:30 AM</span>
            </div>
            <div style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: 34, letterSpacing: "-0.02em", color: INK, marginTop: 18 }}>3 new matches for Junior AI Engineer</div>
            <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 12 }}>
              {KEPT.map((j, i) => {
                const p = prog(f, MAIL_IN + 14 + i * 6, 14);
                return (
                  <div
                    key={j.title}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "12px 16px",
                      borderRadius: 14,
                      background: PAPER,
                      border: `2px solid #e6dfd0`,
                      opacity: p,
                      transform: `translateX(${(1 - p) * 30}px)`,
                    }}
                  >
                    <Logo j={j} size={46} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 23, color: INK }}>{j.title}</div>
                      <div style={{ fontSize: 18, color: "#6e6555", marginTop: 2 }}>
                        {j.co}, {j.place}
                      </div>
                    </div>
                    <div style={{ padding: "6px 14px", borderRadius: 999, background: GOOD, color: "#fff", fontFamily: DISPLAY, fontWeight: 800, fontSize: 22, border: `2.5px solid ${INK}` }}>{j.score}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 10, fontSize: 18, color: "#4a4235" }}>
              <span style={{ padding: "5px 10px", borderRadius: 8, background: "#e3f1e7", color: GOOD, fontWeight: 600, border: `2px solid ${GOOD}` }}>XLSX</span>
              goosejobs-matches.xlsx
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
