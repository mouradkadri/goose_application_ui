import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { C, SHADOW } from "../theme";
import { CONTENT_W, J, PAD } from "../geometry";
import { T } from "../timeline";
import { CO } from "../data";
import { caretOn, countUp, fadeUp, pressScale, prog, springIn, typed, viewState } from "../lib/anim";
import { I } from "../components/Icons";
import { Button, Card, CheckBadge, Chip, CompanyLogo, Ring } from "../components/ui";
import { GooseHead } from "../components/Goose";

const QUESTION = "What's their interview process like?";
const ANSWER = "Four stages, about 3 weeks end to end:";
const STEPS = [
  ["Recruiter call", "30 min · motivation & logistics"],
  ["Take-home", "Retrieval ranking task · 3h, time-boxed"],
  ["ML system design", "60 min with two senior engineers"],
  ["Team fit", "Hiring manager · ships offer in ~5 days"],
];

// ── Stat tile ────────────────────────────────────────────────
const Tile: React.FC<{ i: number; icon: React.ReactNode; label: string; children: React.ReactNode }> = ({ i, icon, label, children }) => {
  const f = useCurrentFrame();
  const col = i % 2;
  const row = Math.floor(i / 2);
  const p = springIn(f, T.jobIn + 10 + i * 4);
  return (
    <Card
      style={{
        left: PAD + col * (J.tileW + 16),
        top: J.tilesY + row * (J.tileH + 16),
        width: J.tileW,
        height: J.tileH,
        padding: "18px 20px",
        opacity: Math.min(1, p * 1.3),
        transform: `translateY(${(1 - p) * 14}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: C.muted }}>
        {icon}
        {label}
      </div>
      {children}
    </Card>
  );
};

export const JobView: React.FC = () => {
  const f = useCurrentFrame();
  const v = viewState(f, T.jobIn, T.clickTailor + 8);
  if (!v.visible) return null;
  const s = T.jobIn;

  // stats
  const team = countUp(f, s + 14, 30, 0, 240);
  const band = prog(f, s + 16, 30);

  // chat state
  const focused = f >= T.clickInput;
  const sent = f >= T.clickSend + 2;
  const q = sent ? "" : typed(QUESTION, f, T.typeStart, T.typeDur);
  const typing = f >= T.typeStart && f < T.typeStart + T.typeDur;
  const thinking = f >= T.thinkStart && f < T.answerStart;
  const answer = typed(ANSWER, f, T.answerStart, 18);
  const suggestOut = prog(f, T.clickSend, 10);

  return (
    <div style={{ position: "absolute", inset: 0, ...v.style }}>
      {/* header */}
      <div style={{ position: "absolute", left: PAD, top: 30, display: "flex", alignItems: "center", gap: 18, ...fadeUp(f, s + 2) }}>
        <CompanyLogo co={CO.northwind} size={60} />
        <div>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>Senior ML Engineer</div>
          <div style={{ fontSize: 15.5, color: C.muted, marginTop: 4 }}>
            <span style={{ color: C.ink2, fontWeight: 600 }}>Northwind</span> · Remote (EU) · Full-time · Posted 2h ago
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: J.tailorBtn.x, top: J.tailorBtn.y, ...fadeUp(f, s + 4) }}>
        <Button
          variant="secondary"
          w={J.tailorBtn.w}
          h={J.tailorBtn.h}
          scale={pressScale(f, T.clickTailor)}
          icon={<I.Sparkle size={17} color={C.accent} />}
          style={{
            borderColor: interpolateColors(prog(f, T.clickTailor - 12, 8), [0, 1], [C.lineStrong, C.accentLine]),
            background: interpolateColors(prog(f, T.clickTailor - 12, 8), [0, 1], ["#ffffff", "#FFFAF6"]),
          }}
        >
          Tailor resume
        </Button>
      </div>
      <div style={{ position: "absolute", left: J.applyBtn.x, top: J.applyBtn.y, ...fadeUp(f, s + 5) }}>
        <Button w={J.applyBtn.w} h={J.applyBtn.h} iconRight={<I.ArrowRight size={17} color="#fff" stroke={2} />}>
          Apply with autofill
        </Button>
      </div>

      {/* tabs */}
      <div style={{ position: "absolute", left: PAD, top: 114, width: CONTENT_W - PAD * 2, height: 44, borderBottom: `1px solid ${C.line}`, ...fadeUp(f, s + 6) }}>
        <div style={{ display: "flex", gap: 30, height: "100%" }}>
          {["Overview", "Company intel", "Interview prep", "Similar roles"].map((t) => {
            const a = t === "Company intel";
            return (
              <div
                key={t}
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  fontSize: 15.5,
                  fontWeight: a ? 600 : 500,
                  color: a ? C.ink : C.muted,
                  borderBottom: a ? `2px solid ${C.ink}` : "2px solid transparent",
                  marginBottom: -1,
                }}
              >
                {t}
              </div>
            );
          })}
        </div>
      </div>

      {/* stat tiles */}
      <Tile i={0} icon={<I.Dollar size={16} color={C.faint} />} label="Compensation · Senior">
        <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em", marginTop: 8 }}>$165k – $210k</div>
        <div style={{ position: "relative", height: 6, borderRadius: 99, background: C.sunken, marginTop: 18 }}>
          <div style={{ position: "absolute", left: "18%", width: `${64 * band}%`, height: "100%", borderRadius: 99, background: C.ink }} />
          <div
            style={{
              position: "absolute",
              left: "56%",
              top: -5,
              width: 16,
              height: 16,
              borderRadius: 99,
              background: C.accent,
              border: "3px solid #fff",
              boxShadow: SHADOW.xs,
              opacity: prog(f, s + 34, 10),
              transform: "translateX(-50%)",
            }}
          />
        </div>
        <div style={{ fontSize: 12.5, color: C.muted, marginTop: 8, opacity: prog(f, s + 36, 10) }}>
          Your target <b style={{ color: C.accentInk }}>$185k</b> sits above median
        </div>
      </Tile>
      <Tile i={1} icon={<I.Users size={16} color={C.faint} />} label="Team size">
        <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
          {team} <span style={{ fontSize: 16, fontWeight: 500, color: C.muted }}>people</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 16, fontSize: 14, color: C.green, fontWeight: 500 }}>
          <I.Trend size={16} color={C.green} />
          +18% headcount this year
        </div>
      </Tile>
      <Tile i={2} icon={<I.Rocket size={16} color={C.faint} />} label="Funding">
        <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em", marginTop: 8 }}>Series C</div>
        <div style={{ fontSize: 14, color: C.muted, marginTop: 16 }}>$85M raised · profitable unit economics</div>
      </Tile>
      <Tile i={3} icon={<I.Star size={16} color={C.faint} />} label="Culture">
        <div style={{ fontSize: 26, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em", marginTop: 8 }}>
          4.4 <span style={{ fontSize: 16, fontWeight: 500, color: C.muted }}>/ 5</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 14 }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <svg key={k} width="17" height="17" viewBox="0 0 24 24" style={{ opacity: prog(f, s + 24 + k * 2, 8) }}>
              <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill={k < 4 ? C.accent : C.accentLine} />
            </svg>
          ))}
          <span style={{ fontSize: 13.5, color: C.muted, marginLeft: 8 }}>128 employee reviews</span>
        </div>
      </Tile>

      {/* why you match */}
      <Card style={{ left: J.matchCard.x, top: J.matchCard.y, width: J.matchCard.w, height: J.matchCard.h, padding: "22px 26px", ...fadeUp(f, s + 24) }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 17.5, fontWeight: 600, color: C.ink }}>Why you're a strong match</div>
          <Ring value={94 * prog(f, s + 28, 30)} size={42} stroke={4}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>94</span>
          </Ring>
        </div>
        <div style={{ marginTop: 8 }}>
          {[
            { ok: true, t: "6 of 6 core skills", r: <div style={{ display: "flex", gap: 6 }}>{["Python", "PyTorch", "SQL"].map((x) => <Chip key={x} h={26} size={12.5}>{x}</Chip>)}<Chip h={26} size={12.5}>+3</Chip></div> },
            { ok: true, t: "Shipped retrieval systems in production", r: <span>2 projects</span> },
            { ok: true, t: "Remote (EU) eligible", r: <span>Based in Lisbon</span> },
            { ok: false, t: "Kubernetes not on your resume", r: <span style={{ color: C.accentInk, fontWeight: 600 }}>Fix with Tailor →</span> },
          ].map((row, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                height: 56,
                borderTop: i === 0 ? "none" : `1px solid ${C.line}`,
                fontSize: 14.5,
                color: C.muted,
                ...fadeUp(f, s + 30 + i * 4, 14, 8),
              }}
            >
              {row.ok ? (
                <CheckBadge size={24} />
              ) : (
                <div style={{ width: 24, height: 24, borderRadius: 99, background: C.amberSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <I.Alert size={18} color={C.amber} stroke={2.6} />
                </div>
              )}
              <span style={{ fontSize: 15.5, fontWeight: 500, color: C.ink }}>{row.t}</span>
              <div style={{ marginLeft: "auto" }}>{row.r}</div>
            </div>
          ))}
        </div>
      </Card>

      {/* ask panel */}
      <Card style={{ left: J.chat.x, top: J.chat.y, width: J.chat.w, height: J.chat.h, overflow: "hidden", ...fadeUp(f, s + 16) }}>
        <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 20px", borderBottom: `1px solid ${C.line}` }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: C.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <I.Sparkle size={18} color={C.accent} />
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: C.ink }}>Ask about Northwind</div>
            <div style={{ fontSize: 12.5, color: C.muted }}>Answers grounded in 214 sources</div>
          </div>
        </div>

        {/* suggestions (before sending) */}
        {suggestOut < 1 && (
          <div style={{ position: "absolute", left: 20, top: 88, right: 20, opacity: 1 - suggestOut, transform: `translateY(${-8 * suggestOut}px)` }}>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", color: C.faint }}>TRY ASKING</div>
            {["How does pay compare to market?", "What's the remote policy?", "Who's the hiring manager?"].map((t, i) => (
              <div
                key={t}
                style={{
                  marginTop: i === 0 ? 12 : 8,
                  height: 42,
                  borderRadius: 10,
                  border: `1px solid ${C.line}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "0 14px",
                  fontSize: 14.5,
                  color: C.ink2,
                  ...fadeUp(f, s + 24 + i * 4, 14, 6),
                }}
              >
                {t}
                <I.ArrowUpRight size={15} color={C.faint} />
              </div>
            ))}
          </div>
        )}

        {/* conversation */}
        {sent && (
          <>
            <div style={{ position: "absolute", right: 20, top: 84, ...fadeUp(f, T.clickSend + 2, 12, 10) }}>
              <div style={{ background: C.ink, color: "#fff", fontSize: 15, padding: "11px 16px", borderRadius: "16px 16px 4px 16px" }}>{QUESTION}</div>
            </div>
            <div style={{ position: "absolute", left: 20, top: 148, right: 20, ...fadeUp(f, T.thinkStart, 10, 6) }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <GooseHead size={28} />
                <span style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>Goose</span>
                {thinking && (
                  <div style={{ display: "flex", gap: 4, marginLeft: 4 }}>
                    {[0, 1, 2].map((k) => (
                      <div key={k} style={{ width: 6, height: 6, borderRadius: 99, background: C.accent, opacity: 0.3 + 0.7 * Math.abs(Math.sin((f - T.thinkStart) / 5 - k * 0.7)) }} />
                    ))}
                  </div>
                )}
              </div>
              <div style={{ fontSize: 15.5, color: C.ink, marginTop: 12, minHeight: 22 }}>{answer}</div>
              <div style={{ position: "relative", marginTop: 12 }}>
                <div
                  style={{
                    position: "absolute",
                    left: 12,
                    top: 14,
                    width: 2,
                    height: 3 * 48 * prog(f, T.stepsStart, 30),
                    background: C.accentLine,
                  }}
                />
                {STEPS.map(([a, b], i) => (
                  <div key={a} style={{ position: "relative", display: "flex", gap: 14, height: 48, ...fadeUp(f, T.stepsStart + i * 8, 12, 8) }}>
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 99,
                        background: "#fff",
                        border: `2px solid ${C.accent}`,
                        color: C.accentInk,
                        fontSize: 12.5,
                        fontWeight: 700,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {i + 1}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: C.ink }}>{a}</div>
                      <div style={{ fontSize: 13, color: C.muted, marginTop: 1 }}>{b}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10, ...fadeUp(f, T.sourcesIn, 12, 6) }}>
                {["Interview reviews · 41", "Eng blog", "Careers page"].map((t, i) => (
                  <div
                    key={t}
                    style={{ display: "flex", alignItems: "center", gap: 6, height: 28, padding: "0 10px 0 4px", borderRadius: 8, background: C.sunken, fontSize: 12.5, color: C.ink2 }}
                  >
                    <span style={{ width: 20, height: 20, borderRadius: 6, background: "#fff", border: `1px solid ${C.line}`, fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {i + 1}
                    </span>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* input */}
        <div
          style={{
            position: "absolute",
            left: J.input.x,
            top: J.input.y,
            width: J.input.w,
            height: J.input.h,
            borderRadius: 14,
            background: "#fff",
            border: `1px solid ${focused && !sent ? C.accent : C.lineStrong}`,
            boxShadow: focused && !sent ? `0 0 0 4px ${C.accentSoft}` : SHADOW.xs,
            display: "flex",
            alignItems: "center",
            padding: "0 8px 0 16px",
          }}
        >
          <div style={{ flex: 1, fontSize: 15, color: q ? C.ink : C.faint, display: "flex", alignItems: "center", whiteSpace: "nowrap", overflow: "hidden" }}>
            {q || (focused && !sent ? "" : "Ask anything about Northwind…")}
            {focused && !sent && (typing || caretOn(f)) && <span style={{ display: "inline-block", width: 2, height: 20, background: C.accent, marginLeft: 1 }} />}
          </div>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              background: q ? C.ink : C.sunken,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pressScale(f, T.clickSend)})`,
            }}
          >
            <I.ArrowUp size={18} color={q ? "#fff" : C.faint} stroke={2.2} />
          </div>
        </div>
      </Card>
    </div>
  );
};
