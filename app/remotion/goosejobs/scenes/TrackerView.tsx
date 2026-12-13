import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SHADOW } from "../theme";
import { K, PAD } from "../geometry";
import { EMBED, T } from "../timeline";
import { useVariant } from "../variant";
import { CO, Co } from "../data";
import { fadeUp, prog, springIn, viewState } from "../lib/anim";
import { Chip, CompanyLogo } from "../components/ui";

type Item = { co: Co; title: string; note: string; tone: "neutral" | "amber" | "blue" | "violet" | "green" | "accent" };

const COLS: { name: string; dot: string; items: Item[] }[] = [
  {
    name: "Saved",
    dot: C.faint,
    items: [
      { co: CO.parcel, title: "Machine Learning Engineer", note: "Saved 2d ago", tone: "neutral" },
      { co: CO.halcyon, title: "MLOps Engineer", note: "Closes Dec 19", tone: "amber" },
    ],
  },
  {
    name: "Applied",
    dot: C.blue,
    items: [
      { co: CO.lumen, title: "Data Scientist, Search", note: "Viewed by recruiter", tone: "blue" },
      { co: CO.kite, title: "AI Engineer, LLM Apps", note: "Applied Dec 7", tone: "neutral" },
    ],
  },
  {
    name: "Interviewing",
    dot: C.violet,
    items: [
      { co: CO.quanta, title: "ML Engineer", note: "Tech screen · Thu 2pm", tone: "violet" },
      { co: CO.verde, title: "Applied Scientist", note: "Onsite · Dec 18", tone: "violet" },
    ],
  },
  {
    name: "Offer",
    dot: C.green,
    items: [{ co: CO.atlas, title: "ML Engineer", note: "Reply by Dec 20", tone: "green" }],
  },
];

const TrackCard: React.FC<{ item: Item; style?: React.CSSProperties; glow?: number }> = ({ item, style, glow = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: 12,
      right: 12,
      height: K.cardH,
      borderRadius: 12,
      background: "#fff",
      border: `1px solid ${glow > 0.02 ? C.accentLine : C.line}`,
      boxShadow: glow > 0.02 ? `0 0 0 ${4 * glow}px ${C.accentSoft}, ${SHADOW.lift}` : SHADOW.xs,
      padding: "14px 14px",
      ...style,
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <CompanyLogo co={item.co} size={30} />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14.5, fontWeight: 600, color: C.ink, whiteSpace: "nowrap" }}>{item.title}</div>
        <div style={{ fontSize: 12.5, color: C.muted }}>{item.co.name}</div>
      </div>
    </div>
    <div style={{ marginTop: 10 }}>
      <Chip tone={item.tone} h={22} size={12}>
        {item.note}
      </Chip>
    </div>
  </div>
);

export const TrackerView: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const embed = useVariant() === "embed";
  const v = viewState(f, T.trackerIn, embed ? EMBED.resetAt : null);
  if (!v.visible) return null;
  const s = T.trackerIn;

  const drop = spring({ frame: f - T.newCard, fps, config: { damping: 15, stiffness: 150 } });
  const glow = prog(f, T.newCard, 8) * (1 - prog(f, T.newCard + 26, 30));
  const step = K.cardH + K.cardGap;

  return (
    <div style={{ position: "absolute", inset: 0, ...v.style }}>
      <div style={{ position: "absolute", left: PAD, top: 32, ...fadeUp(f, s + 2) }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>Applications</div>
        <div style={{ fontSize: 15.5, color: C.muted, marginTop: 5 }}>Goose tracks replies, interviews and deadlines for you.</div>
      </div>
      <div style={{ position: "absolute", right: PAD, top: 44, display: "flex", gap: 8, ...fadeUp(f, s + 4) }}>
        <Chip h={34} size={14} style={{ background: "#fff", border: `1px solid ${C.line}` }}>
          {f >= T.newCard ? 10 : 9} active
        </Chip>
        <Chip tone="violet" h={34} size={14}>
          2 interviews this week
        </Chip>
      </div>

      {COLS.map((col, ci) => {
        const isApplied = col.name === "Applied";
        const count = col.items.length + (isApplied && f >= T.newCard + 4 ? 1 : 0);
        return (
          <div
            key={col.name}
            style={{
              position: "absolute",
              left: PAD + ci * (K.colW + K.gap),
              top: K.colY,
              width: K.colW,
              height: K.colH,
              borderRadius: 16,
              background: C.sunken,
              ...fadeUp(f, s + 6 + ci * 3, 16, 14),
            }}
          >
            <div style={{ position: "absolute", left: 16, right: 16, top: 16, display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: col.dot }} />
              <span style={{ fontSize: 15, fontWeight: 600, color: C.ink }}>{col.name}</span>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: C.muted, background: "#fff", borderRadius: 99, padding: "2px 8px", fontVariantNumeric: "tabular-nums" }}>{count}</span>
            </div>
            {isApplied && f >= T.newCard && (
              <TrackCard
                glow={glow}
                item={{ co: CO.northwind, title: "Senior ML Engineer", note: "Autofilled · just now", tone: "accent" }}
                style={{ top: 52, opacity: Math.min(1, drop * 1.4), transform: `translateY(${(1 - drop) * -26}px) scale(${0.94 + 0.06 * drop})` }}
              />
            )}
            {col.items.map((it, i) => {
              const shift = isApplied ? drop * step : 0;
              const p = springIn(f, s + 10 + ci * 3 + i * 3);
              return (
                <TrackCard
                  key={it.title + it.co.name}
                  item={it}
                  style={{ top: 52 + i * step + shift, opacity: Math.min(1, p * 1.3), transform: `translateY(${(1 - p) * 10}px)` }}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
