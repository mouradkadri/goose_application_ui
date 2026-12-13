import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Glove } from "./components/Cursor";
import { I } from "./components/Icons";
import { CheckBadge, Chip, CompanyLogo, Ring, Spinner, Wordmark } from "./components/ui";
import { CO } from "./data";
import { FONT } from "./fonts";
import { EASE, clamp01, countUp, lerp, prog } from "./lib/anim";
import { C, SHADOW } from "./theme";

// ─────────────────────────────────────────────────────────────
// Close-up loop for the landing page's daily-digest section:
// drag a CV in → GooseJobs reads it → ranked jobs with scores → digest turned on.
// Same look as the hero demo (theme, glove cursor, rings). Fictional data.
// ─────────────────────────────────────────────────────────────

export const UPLOAD = { w: 1000, h: 800, fps: 30, frames: 300 } as const;
/** Frame used as the still for reduced motion and the poster. */
export const UPLOAD_STILL = 262;

const T = {
  cursorIn: 10,
  toFile: 16, // cursor travels to the file
  grab: 40,
  dragStart: 44,
  dragEnd: 90,
  drop: 92,
  readEnd: 140, // progress bar done
  chipsIn: 112,
  collapse: 150, // drop zone shrinks to a summary row
  searchIn: 160,
  jobsIn: 182,
  toastIn: 236,
  fadeOut: 284,
};

const FILE0 = { x: 800, y: 500 }; // file tile top-left at rest (lower right, "on the desktop")
const FILE_GRIP = { x: 58, y: 40 }; // where the glove holds the tile
const ZONE = { x: 60, y: 150, w: 880, h: 300 };
const ZONE_SMALL_H = 96;
const DROP_AT = { x: ZONE.x + ZONE.w / 2, y: ZONE.y + 150 };

const SKILLS = ["Python", "PyTorch", "RAG", "Docker", "SQL", "Junior · 1 yr"];
const JOBS = [
  { co: CO.kite, title: "Junior AI Engineer", place: "Tunis · Hybrid", score: 92 },
  { co: CO.lumen, title: "ML Engineer, LLM apps", place: "Remote", score: 90 },
  { co: CO.verde, title: "Full-stack Developer", place: "Tunis", score: 88 },
];

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Glove position: offscreen → file → (drag, arced) → drop point → away. */
function cursorPos(f: number) {
  const start = { x: 1060, y: 900 };
  const grip = { x: FILE0.x + FILE_GRIP.x, y: FILE0.y + FILE_GRIP.y };
  const away = { x: 900, y: 760 };
  if (f < T.toFile) return start;
  if (f < T.grab) {
    const p = prog(f, T.toFile, T.grab - T.toFile - 2, EASE.cursor);
    return { x: lerp(start.x, grip.x, p), y: lerp(start.y, grip.y, p) };
  }
  if (f < T.dragStart) return grip;
  if (f < T.dragEnd) {
    const p = prog(f, T.dragStart, T.dragEnd - T.dragStart, EASE.inOut);
    const arc = Math.sin(p * Math.PI) * -70; // lift while carrying
    return { x: lerp(grip.x, DROP_AT.x, p), y: lerp(grip.y, DROP_AT.y, p) + arc };
  }
  if (f < T.drop + 8) return DROP_AT;
  const p = prog(f, T.drop + 8, 26, EASE.cursor);
  return { x: lerp(DROP_AT.x, away.x, p), y: lerp(DROP_AT.y, away.y, p) };
}

const PdfTile: React.FC<{ lift: number }> = ({ lift }) => (
  <div
    style={{
      width: 116,
      height: 146,
      borderRadius: 14,
      background: "#fff",
      border: `2px solid ${C.ink}`,
      boxShadow: `${4 + lift * 6}px ${5 + lift * 10}px 0 ${C.ink}`,
      position: "relative",
      overflow: "hidden",
    }}
  >
    <div style={{ position: "absolute", top: 0, right: 0, width: 30, height: 30, background: C.sunken, borderBottomLeftRadius: 10, borderLeft: `2px solid ${C.ink}`, borderBottom: `2px solid ${C.ink}` }} />
    {[34, 50, 62, 74, 86].map((y, i) => (
      <div key={y} style={{ position: "absolute", left: 16, top: y, height: 6, width: i === 0 ? 50 : 84 - (i % 2) * 18, borderRadius: 3, background: i === 0 ? C.ink2 : C.lineStrong }} />
    ))}
    <div style={{ position: "absolute", left: 14, bottom: 12, padding: "3px 8px", borderRadius: 6, background: "#E5484D", color: "#fff", fontSize: 15, fontWeight: 700 }}>PDF</div>
  </div>
);

export const UploadDemo: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();

  // ── cursor + file ───────────────────────────────────────────
  const cur = cursorPos(f);
  const back = cursorPos(f - 3);
  const lean = Math.max(-14, Math.min(14, (cur.x - back.x) * 0.5));
  const cursorIn = spring({ frame: f - T.cursorIn, fps, config: { damping: 11, stiffness: 160 } });
  const cursorOut = prog(f, T.drop + 30, 14, EASE.inOut);
  const grabSquash =
    f >= T.grab - 6 && f < T.dragStart + 8
      ? interpolate(f, [T.grab - 6, T.grab, T.dragStart + 8], [1, 0.82, 0.92], CLAMP)
      : f >= T.dragStart + 8 && f < T.drop
        ? 0.92
        : f >= T.drop
          ? 0.92 + 0.08 * spring({ frame: f - T.drop, fps, config: { damping: 8, stiffness: 220 } })
          : 1;

  const carrying = f >= T.grab && f < T.drop;
  const dropped = f >= T.drop;
  const lift = carrying ? prog(f, T.grab, 10) : 0;
  const filePos = carrying ? { x: cur.x - FILE_GRIP.x, y: cur.y - FILE_GRIP.y } : FILE0;
  const fileTilt = carrying ? lean * 0.6 - 4 * lift : 0;
  const sink = prog(f, T.drop, 10, EASE.inOut); // tile shrinks into the zone
  const overZone = carrying && prog(f, T.dragStart, T.dragEnd - T.dragStart, EASE.inOut) > 0.62;

  // ── drop zone ──────────────────────────────────────────────
  const collapse = prog(f, T.collapse, 16, EASE.inOut);
  const zoneH = lerp(ZONE.h, ZONE_SMALL_H, collapse);
  const hover = overZone ? 1 : dropped ? 1 - prog(f, T.drop, 12) : 0;
  const reading = dropped && f < T.collapse + 4;
  const readP = prog(f, T.drop + 4, T.readEnd - T.drop - 4, EASE.inOut);
  const idleOpacity = 1 - prog(f, T.drop, 8);

  // ── results ────────────────────────────────────────────────
  const searchP = prog(f, T.searchIn, 12);
  const searchingDone = f >= T.jobsIn + 6;
  const toast = spring({ frame: f - T.toastIn, fps, config: { damping: 14, stiffness: 150 } });
  const fade = 1 - prog(f, T.fadeOut, 16, EASE.inOut);

  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, color: C.ink, opacity: fade }}>
      {/* app panel (close-up) */}
      <div style={{ position: "absolute", left: 28, top: 28, right: 28, bottom: 28, background: C.content, borderRadius: 30, border: `1px solid ${C.line}`, boxShadow: SHADOW.lift }} />

      {/* header */}
      <div style={{ position: "absolute", left: ZONE.x, top: 62, display: "flex", alignItems: "center", gap: 14 }}>
        <Wordmark size={26} />
        <span style={{ color: C.faint, fontSize: 22 }}>/</span>
        <span style={{ fontSize: 24, fontWeight: 600, color: C.ink2 }}>New search</span>
      </div>
      <div style={{ position: "absolute", left: ZONE.x, top: 104, fontSize: 19, color: C.muted }}>Drop your resume. GooseJobs does the rest.</div>

      {/* drop zone */}
      <div
        style={{
          position: "absolute",
          left: ZONE.x,
          top: ZONE.y,
          width: ZONE.w,
          height: zoneH,
          borderRadius: 26,
          border: `3px ${collapse > 0.5 ? "solid" : "dashed"} ${hover > 0.5 ? C.tealDeep : collapse > 0.5 ? C.line : C.lineStrong}`,
          background: hover > 0 ? `rgba(162,186,179,${0.22 * hover})` : collapse > 0.5 ? C.surface : "transparent",
          overflow: "hidden",
          boxShadow: collapse > 0.5 ? SHADOW.card : "none",
        }}
      >
        {/* idle prompt */}
        {idleOpacity > 0 && (
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, opacity: idleOpacity }}>
            <div style={{ width: 76, height: 76, borderRadius: 22, background: hover > 0.5 ? C.teal : C.sunken, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${-6 * hover}px)` }}>
              <I.Upload size={38} color={C.ink} stroke={2} />
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.02em" }}>{hover > 0.5 ? "Release to upload" : "Drop your resume here"}</div>
            <div style={{ fontSize: 18, color: C.muted }}>PDF, up to 5 MB</div>
          </div>
        )}

        {/* reading the CV */}
        {dropped && (
          <div style={{ position: "absolute", left: 34, right: 34, top: lerp(40, 22, collapse), display: "flex", flexDirection: "column", gap: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: "#FDECEC", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <I.File size={28} color="#E5484D" stroke={2} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 25, fontWeight: 600 }}>Amira_Ben_Salah_CV.pdf</div>
                <div style={{ fontSize: 19, color: C.muted, marginTop: 4 }}>
                  {reading && readP < 1 ? "Reading your resume…" : `${SKILLS.length - 1} skills and your level found`}
                </div>
              </div>
              {readP < 1 ? <Spinner size={30} /> : <CheckBadge size={34} p={spring({ frame: f - T.readEnd, fps, config: { damping: 10, stiffness: 200 } })} />}
            </div>
            {/* progress bar */}
            <div style={{ height: 10, borderRadius: 99, background: C.sunken, overflow: "hidden", opacity: 1 - collapse }}>
              <div style={{ height: "100%", width: `${readP * 100}%`, background: C.accent, borderRadius: 99 }} />
            </div>
            {/* extracted skills */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, opacity: 1 - collapse }}>
              {SKILLS.map((s, i) => {
                const p = spring({ frame: f - (T.chipsIn + i * 4), fps, config: { damping: 12, stiffness: 200 } });
                return (
                  <div key={s} style={{ transform: `scale(${p})`, opacity: clamp01(p * 1.4) }}>
                    <Chip tone={i === SKILLS.length - 1 ? "accent" : "green"} h={40} size={18}>
                      {s}
                    </Chip>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* searching + results */}
      {f >= T.searchIn && (
        <div style={{ position: "absolute", left: ZONE.x, top: ZONE.y + ZONE_SMALL_H + 26, width: ZONE.w, opacity: searchP }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 21, color: C.muted, height: 32 }}>
            {searchingDone ? <I.Check size={22} color={C.green} stroke={2.6} /> : <Spinner size={22} />}
            {searchingDone ? (
              <span>
                <b style={{ color: C.ink }}>{JOBS.length} strong matches</b>, ranked against your resume
              </span>
            ) : (
              "Searching 20+ job boards…"
            )}
          </div>
          <div style={{ marginTop: 18, display: "flex", flexDirection: "column", gap: 14 }}>
            {JOBS.map((j, i) => {
              const at = T.jobsIn + i * 8;
              const p = prog(f, at, 16);
              if (f < at) return null;
              const val = countUp(f, at + 2, 26, 0, j.score);
              return (
                <div
                  key={j.title}
                  style={{
                    height: 104,
                    borderRadius: 18,
                    background: C.surface,
                    border: `1px solid ${C.line}`,
                    boxShadow: SHADOW.card,
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    padding: "0 22px",
                    opacity: p,
                    transform: `translateY(${(1 - p) * 26}px)`,
                  }}
                >
                  <CompanyLogo co={j.co} size={62} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.01em" }}>{j.title}</div>
                    <div style={{ fontSize: 20, color: C.muted, marginTop: 5, display: "flex", alignItems: "center", gap: 6 }}>
                      {j.co.name} <span style={{ color: C.faint }}>·</span> <I.MapPin size={16} color={C.faint} /> {j.place}
                    </div>
                  </div>
                  <Ring value={val} size={78} stroke={7} color={j.score >= 85 ? C.green : C.amber} track={j.score >= 85 ? C.greenSoft : C.amberSoft}>
                    <span style={{ fontSize: 25, fontWeight: 700 }}>{val}</span>
                  </Ring>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* digest toast */}
      {f >= T.toastIn && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 50,
            transform: `translate(-50%, ${(1 - toast) * 90}px)`,
            opacity: clamp01(toast * 1.3),
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 24px",
            borderRadius: 18,
            background: C.ink,
            color: "#fff",
            fontSize: 22,
            fontWeight: 500,
            boxShadow: SHADOW.pop,
            whiteSpace: "nowrap",
          }}
        >
          <I.Bell size={24} color={C.cream} stroke={2} />
          Daily digest on: new matches every morning
        </div>
      )}

      {/* file tile on the "desktop", then carried */}
      {sink < 1 && (
        <div
          style={{
            position: "absolute",
            left: dropped ? DROP_AT.x - FILE_GRIP.x : filePos.x,
            top: dropped ? DROP_AT.y - FILE_GRIP.y : filePos.y,
            transform: `rotate(${fileTilt}deg) scale(${(1 + 0.06 * lift) * (1 - sink)})`,
            transformOrigin: `${FILE_GRIP.x}px ${FILE_GRIP.y}px`,
            opacity: 1 - sink,
          }}
        >
          <PdfTile lift={lift} />
          {!carrying && !dropped && <div style={{ marginTop: 10, width: 140, marginLeft: -12, textAlign: "center", fontSize: 15, color: C.ink2 }}>Amira_CV.pdf</div>}
        </div>
      )}

      {/* glove cursor */}
      {f >= T.cursorIn && cursorOut < 1 && (
        <div
          style={{
            position: "absolute",
            left: cur.x,
            top: cur.y,
            transform: `rotate(${-18 + lean}deg) scale(${cursorIn * (1 - cursorOut) * grabSquash})`,
            transformOrigin: "0 0",
          }}
        >
          <Glove />
        </div>
      )}
    </AbsoluteFill>
  );
};
