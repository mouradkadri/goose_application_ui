import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { C, SHADOW } from "../theme";
import { CONTENT_W, M, PAD } from "../geometry";
import { T } from "../timeline";
import { JOBS } from "../data";
import { fadeUp, pressScale, prog, springIn, viewState } from "../lib/anim";
import { I } from "../components/Icons";
import { Card, Chip, CompanyLogo, Ring } from "../components/ui";

const ringColor = (s: number) => (s >= 85 ? C.green : s >= 78 ? "#65A30D" : C.amber);

const JobCard: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const job = JOBS[i];
  const start = T.matchesIn + 10 + i * 5;
  const p = springIn(f, start);
  const first = i === 0;
  const hover = first ? prog(f, T.clickJob - 18, 10) : 0;
  const press = first ? pressScale(f, T.clickJob) : 1;
  const score = job.score * prog(f, start + 6, 34);

  return (
    <div
      style={{
        position: "absolute",
        left: M.cardX,
        top: M.cardY + i * (M.cardH + M.gap),
        width: M.cardW,
        height: M.cardH,
        borderRadius: 16,
        background: "#fff",
        border: `1px solid ${interpolateColors(hover, [0, 1], [C.line, C.accentLine])}`,
        boxShadow: hover > 0 ? SHADOW.lift : SHADOW.card,
        opacity: Math.min(1, p * 1.3),
        transform: `translateY(${(1 - p) * 18 - hover * 2}px) scale(${press})`,
        display: "flex",
        alignItems: "center",
        padding: "0 22px",
        gap: 18,
      }}
    >
      <CompanyLogo co={job.co} size={54} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 19.5, fontWeight: 600, color: C.ink, letterSpacing: "-0.015em" }}>{job.title}</span>
          {job.fresh && (
            <Chip tone="accent" h={22} size={12}>
              New
            </Chip>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 7, fontSize: 15, color: C.muted }}>
          <span style={{ color: C.ink2, fontWeight: 500 }}>{job.co.name}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <I.MapPin size={15} color={C.faint} />
            {job.place}
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <I.Dollar size={15} color={C.faint} />
            {job.pay}
          </span>
        </div>
      </div>
      <div style={{ textAlign: "right", marginRight: 6 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: ringColor(job.score) }}>{job.score >= 85 ? "Strong match" : "Good match"}</div>
        <div style={{ fontSize: 13, color: C.faint, marginTop: 3 }}>Posted {job.posted}</div>
      </div>
      <Ring value={score} size={60} stroke={5} color={ringColor(job.score)}>
        <span style={{ fontSize: 17, fontWeight: 700, color: C.ink }}>{Math.round(score)}</span>
      </Ring>
    </div>
  );
};

const WEEK = [2, 1, 3, 1, 0, 2, 4];

export const MatchesView: React.FC = () => {
  const f = useCurrentFrame();
  const v = viewState(f, T.matchesIn, T.clickJob + 6);
  if (!v.visible) return null;
  const s = T.matchesIn;

  return (
    <div style={{ position: "absolute", inset: 0, ...v.style }}>
      {/* header */}
      <div style={{ position: "absolute", left: PAD, top: 32, ...fadeUp(f, s + 2) }}>
        <div style={{ fontSize: 31, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>Good morning, Alex</div>
        <div style={{ marginTop: 6, fontSize: 16.5, color: C.muted }}>12 new roles match your profile today</div>
      </div>

      {/* search */}
      <div
        style={{
          position: "absolute",
          left: CONTENT_W - PAD - 380,
          top: 38,
          width: 380,
          height: 46,
          borderRadius: 12,
          background: "#fff",
          border: `1px solid ${C.line}`,
          boxShadow: SHADOW.xs,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          ...fadeUp(f, s + 4),
        }}
      >
        <I.Search size={18} color={C.faint} />
        <span style={{ fontSize: 15, color: C.faint }}>Search roles, companies, skills…</span>
        <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 600, color: C.muted, border: `1px solid ${C.line}`, borderRadius: 6, padding: "2px 6px" }}>⌘K</span>
      </div>

      {/* filters */}
      <div style={{ position: "absolute", left: PAD, top: 120, display: "flex", gap: 10, ...fadeUp(f, s + 6) }}>
        {["Remote", "Machine Learning", "Senior", "$150k+", "EU time zone"].map((t, i) => (
          <Chip key={t} h={36} size={14.5} tone={i < 3 ? "dark" : "neutral"} style={i < 3 ? {} : { background: "#fff", border: `1px solid ${C.line}` }}>
            {t}
          </Chip>
        ))}
        <Chip h={36} size={14.5} icon={<I.Filter size={15} color={C.muted} />} style={{ background: "transparent", color: C.muted }}>
          More filters
        </Chip>
      </div>

      {JOBS.map((_, i) => (
        <JobCard key={i} i={i} />
      ))}

      {/* right column */}
      <Card style={{ left: M.sideX, top: M.cardY, width: M.sideW, height: 236, padding: 24, ...fadeUp(f, s + 14) }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: C.ink }}>Your week</div>
        <div style={{ display: "flex", gap: 28, marginTop: 16 }}>
          {[
            ["7", "Applied"],
            ["2", "Interviews"],
            ["31", "New matches"],
          ].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>{n}</div>
              <div style={{ fontSize: 13.5, color: C.muted, marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 74, marginTop: 14 }}>
          {WEEK.map((n, i) => {
            const h = 8 + n * 13 * prog(f, s + 22 + i * 2, 24);
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <div style={{ width: "100%", height: h, borderRadius: 6, background: i === 6 ? C.accent : "#E9E6E0" }} />
                <div style={{ fontSize: 11.5, fontWeight: 600, color: i === 6 ? C.accentInk : C.faint }}>{"MTWTFSS"[i]}</div>
              </div>
            );
          })}
        </div>
      </Card>

      <Card style={{ left: M.sideX, top: M.cardY + 252, width: M.sideW, height: 176, padding: 24, background: "#FFFAF6", borderColor: C.accentLine, ...fadeUp(f, s + 18) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.accentInk, fontSize: 14, fontWeight: 600 }}>
          <I.Sparkle size={16} color={C.accent} />
          Goose insight
        </div>
        <div style={{ fontSize: 16.5, lineHeight: 1.5, color: C.ink, marginTop: 10 }}>
          RAG experience is in demand — <b>4 of your top matches</b> list it as a core skill this week.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14, fontSize: 14, fontWeight: 600, color: C.accentInk }}>
          See the 4 roles <I.ArrowRight size={15} color={C.accentInk} stroke={2.2} />
        </div>
      </Card>

      <Card style={{ left: M.sideX, top: M.cardY + 444, width: M.sideW, height: 132, padding: 24, ...fadeUp(f, s + 22) }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 15, fontWeight: 600, color: C.ink }}>
          <span>Profile strength</span>
          <span>86%</span>
        </div>
        <div style={{ height: 8, borderRadius: 99, background: C.sunken, marginTop: 14, overflow: "hidden" }}>
          <div style={{ width: `${86 * prog(f, s + 26, 30)}%`, height: "100%", borderRadius: 99, background: C.ink }} />
        </div>
        <div style={{ fontSize: 13.5, color: C.muted, marginTop: 12 }}>Add 2 project links to reach 95%</div>
      </Card>
    </div>
  );
};
