import React from "react";
import { interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SHADOW } from "../theme";
import { CONTENT_W, PAD, R } from "../geometry";
import { T } from "../timeline";
import { EASE, fadeUp, lerp, pressScale, prog, viewState } from "../lib/anim";
import { I } from "../components/Icons";
import { Button, Card, CheckBadge, Chip, Ring, Spinner } from "../components/ui";

type Seg = { t: string; hl?: boolean };

/** A resume bullet that gets rewritten by the AI at `at`. */
const RewriteBullet: React.FC<{ y: number; from: string; to: Seg[]; at: number }> = ({ y, from, to, at }) => {
  const f = useCurrentFrame();
  const oldOut = prog(f, at, 8);
  const total = to.reduce((n, s) => n + s.t.length, 0);
  const shown = Math.round(prog(f, at + 6, 18, EASE.linear) * total);
  const hl = prog(f, at + 26, 12);
  const editing = prog(f, at - 2, 8) * (1 - prog(f, at + 40, 16));
  const tag = prog(f, at + 30, 12);

  let left = shown;
  return (
    <div style={{ position: "absolute", left: 30, top: y, right: 30, height: 34 }}>
      {/* edit glow */}
      <div style={{ position: "absolute", inset: "-2px -14px", borderRadius: 10, background: C.accentSoft, opacity: editing, border: `1px solid ${C.accentLine}` }} />
      <div style={{ position: "absolute", left: 0, top: 13, width: 5, height: 5, borderRadius: 99, background: C.muted }} />
      {/* old text */}
      {oldOut < 1 && (
        <div style={{ position: "absolute", left: 16, top: 4, fontSize: 15.5, color: C.ink2, opacity: 1 - oldOut, textDecoration: oldOut > 0 ? "line-through" : "none", whiteSpace: "nowrap" }}>
          {from}
        </div>
      )}
      {/* new text */}
      <div style={{ position: "absolute", left: 16, top: 4, fontSize: 15.5, color: C.ink, whiteSpace: "nowrap" }}>
        {to.map((s, i) => {
          const n = Math.max(0, Math.min(s.t.length, left));
          left -= n;
          if (n === 0) return null;
          return (
            <span
              key={i}
              style={
                s.hl
                  ? {
                      backgroundImage: `linear-gradient(${C.accentLine}, ${C.accentLine})`,
                      backgroundRepeat: "no-repeat",
                      backgroundSize: `${hl * 100}% 100%`,
                      borderRadius: 4,
                      padding: "1px 2px",
                      margin: "0 -2px",
                      fontWeight: 600,
                    }
                  : undefined
              }
            >
              {s.t.slice(0, n)}
            </span>
          );
        })}
        {shown > 0 && shown < total && <span style={{ display: "inline-block", width: 2, height: 18, background: C.accent, verticalAlign: "-3px", marginLeft: 1 }} />}
      </div>
      <div style={{ position: "absolute", right: -6, top: 3, opacity: tag, transform: `scale(${0.8 + 0.2 * tag})` }}>
        <Chip tone="accent" h={24} size={12} icon={<I.Sparkle size={12} color={C.accent} />}>
          Rewritten
        </Chip>
      </div>
    </div>
  );
};

const Bullet: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => (
  <div style={{ position: "absolute", left: 30, top: y, right: 30, height: 34 }}>
    <div style={{ position: "absolute", left: 0, top: 13, width: 5, height: 5, borderRadius: 99, background: C.muted }} />
    <div style={{ position: "absolute", left: 16, top: 4, fontSize: 15.5, color: C.ink2, whiteSpace: "nowrap" }}>{children}</div>
  </div>
);

const KEYWORDS: { k: string; found: boolean; addedAt?: number }[] = [
  { k: "RAG pipelines", found: false, addedAt: T.rewriteA + 30 },
  { k: "PyTorch", found: true },
  { k: "Kubernetes", found: false, addedAt: T.rewriteB + 30 },
  { k: "A/B testing", found: false, addedAt: T.rewriteB + 36 },
  { k: "Search ranking", found: true },
];

export const ResumeView: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const v = viewState(f, T.resumeIn, T.clickApply + 8);
  if (!v.visible) return null;
  const s = T.resumeIn;

  const scoreT = prog(f, s + 18, T.tailorDone - (s + 18), EASE.inOut);
  const score = lerp(62, 91, scoreT);
  const ringCol = interpolateColors(score, [62, 78, 91], [C.amber, "#65A30D", C.green]);
  const done = prog(f, T.tailorDone, 14);
  const k8s = spring({ frame: f - (T.rewriteB + 40), fps, config: { damping: 12, stiffness: 200 } });
  const toggle = spring({ frame: f - T.tailorDone, fps, config: { damping: 20, stiffness: 180 } });

  return (
    <div style={{ position: "absolute", inset: 0, ...v.style }}>
      {/* header */}
      <div style={{ position: "absolute", left: PAD, top: 32, ...fadeUp(f, s + 2) }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>Tailor resume</div>
        <div style={{ fontSize: 15.5, color: C.muted, marginTop: 5 }}>
          For <span style={{ color: C.ink2, fontWeight: 600 }}>Senior ML Engineer at Northwind</span> · 38 requirements analyzed
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          left: CONTENT_W - PAD - 232,
          top: 42,
          width: 232,
          height: 42,
          borderRadius: 11,
          background: C.sunken,
          padding: 4,
          display: "flex",
          ...fadeUp(f, s + 4),
        }}
      >
        <div style={{ position: "absolute", left: 4 + toggle * 112, top: 4, width: 112, height: 34, borderRadius: 8, background: "#fff", boxShadow: SHADOW.xs }} />
        {["Original", "Tailored"].map((t, i) => (
          <div
            key={t}
            style={{
              position: "relative",
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              fontSize: 14,
              fontWeight: 600,
              color: interpolateColors(i === 0 ? 1 - toggle : toggle, [0, 1], [C.muted, C.ink]),
            }}
          >
            {i === 1 && <I.Sparkle size={14} color={C.accent} />}
            {t}
          </div>
        ))}
      </div>

      {/* resume paper */}
      <Card style={{ left: R.paper.x, top: R.paper.y, width: R.paper.w, height: R.paper.h, borderRadius: 14, boxShadow: SHADOW.lift, ...fadeUp(f, s + 6, 18, 16) }}>
        <div style={{ position: "absolute", left: 44, top: 40 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em" }}>Alex Martin</div>
          <div style={{ fontSize: 14.5, color: C.muted, marginTop: 4 }}>ML Engineer · Lisbon · alex@martin.dev · github.com/alexm</div>
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, top: 120, height: 1, background: C.line }} />

        <div style={{ position: "absolute", left: 14, right: 14, top: 0 }}>
          <div style={{ position: "absolute", left: 30, top: 140, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", color: C.faint }}>EXPERIENCE</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 166, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 16.5, fontWeight: 600, color: C.ink }}>Machine Learning Engineer · Brightline</span>
            <span style={{ fontSize: 14, color: C.muted }}>2023 — Present</span>
          </div>
          <RewriteBullet
            y={198}
            at={T.rewriteA}
            from="Built a document search system for internal teams."
            to={[{ t: "Built a production " }, { t: "RAG pipeline", hl: true }, { t: " in " }, { t: "PyTorch", hl: true }, { t: " serving 40k queries/day." }]}
          />
          <Bullet y={236}>Cut model inference latency by 38% through batching and caching.</Bullet>
          <RewriteBullet
            y={274}
            at={T.rewriteB}
            from="Deployed models to the cloud and monitored them."
            to={[{ t: "Shipped models on " }, { t: "Kubernetes", hl: true }, { t: " with automated " }, { t: "A/B testing", hl: true }, { t: " and drift alerts." }]}
          />

          <div style={{ position: "absolute", left: 30, right: 30, top: 328, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 16.5, fontWeight: 600, color: C.ink }}>Data Scientist · Parcel</span>
            <span style={{ fontSize: 14, color: C.muted }}>2021 — 2023</span>
          </div>
          <Bullet y={360}>Designed search ranking features that lifted CTR by 12%.</Bullet>
          <Bullet y={398}>Automated weekly reporting for 6 teams with Python and SQL.</Bullet>

          <div style={{ position: "absolute", left: 30, top: 458, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", color: C.faint }}>SKILLS</div>
          <div style={{ position: "absolute", left: 30, top: 484, display: "flex", gap: 8 }}>
            {["Python", "PyTorch", "SQL", "Docker", "AWS", "LangChain"].map((t) => (
              <Chip key={t} h={30} size={13.5}>
                {t}
              </Chip>
            ))}
            <div style={{ transform: `scale(${k8s})`, opacity: Math.min(1, k8s * 1.5) }}>
              <Chip tone="accent" h={30} size={13.5} icon={<I.Sparkle size={12} color={C.accent} />}>
                Kubernetes
              </Chip>
            </div>
          </div>

          <div style={{ position: "absolute", left: 30, top: 546, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", color: C.faint }}>EDUCATION</div>
          <div style={{ position: "absolute", left: 30, right: 30, top: 572, display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 16, fontWeight: 600, color: C.ink }}>MSc Data Science</span>
            <span style={{ fontSize: 14, color: C.muted }}>2021</span>
          </div>
        </div>
      </Card>

      {/* score panel */}
      <Card style={{ left: R.panel.x, top: R.panel.y, width: R.panel.w, height: R.panel.h, ...fadeUp(f, s + 10, 18, 16) }}>
        <div style={{ position: "absolute", left: 28, top: 26 }}>
          <div style={{ fontSize: 17, fontWeight: 600, color: C.ink }}>ATS match score</div>
          <div style={{ fontSize: 13.5, color: C.muted, marginTop: 3 }}>vs. the Northwind job description</div>
        </div>
        <div style={{ position: "absolute", left: 28, top: 86 }}>
          <Ring value={score} size={148} stroke={11} color={ringCol} track={C.sunken}>
            <span style={{ fontSize: 46, fontWeight: 700, color: C.ink, letterSpacing: "-0.04em", lineHeight: 1 }}>{Math.round(score)}</span>
            <span style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>/ 100</span>
          </Ring>
        </div>
        <div style={{ position: "absolute", left: 206, top: 104, right: 24 }}>
          <div style={{ opacity: 1 - done, position: "absolute", top: 0 }}>
            <div style={{ fontSize: 19, fontWeight: 600, color: C.ink }}>Optimizing…</div>
            <div style={{ fontSize: 14, color: C.muted, marginTop: 6, lineHeight: 1.45 }}>Matching your experience to what Northwind screens for</div>
          </div>
          <div style={{ opacity: done, position: "absolute", top: 0, transform: `translateY(${(1 - done) * 8}px)` }}>
            <Chip tone="green" h={26} size={13} style={{ fontWeight: 700 }}>
              +29 pts
            </Chip>
            <div style={{ fontSize: 19, fontWeight: 600, color: C.ink, marginTop: 10 }}>Excellent match</div>
            <div style={{ fontSize: 14, color: C.muted, marginTop: 4 }}>Top 5% of applicants for this role</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 28, right: 28, top: 258, height: 1, background: C.line }} />
        <div style={{ position: "absolute", left: 28, top: 278, fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", color: C.faint }}>KEYWORDS FROM THE JOB</div>

        {KEYWORDS.map((kw, i) => {
          const added = kw.addedAt != null ? spring({ frame: f - kw.addedAt, fps, config: { damping: 12, stiffness: 220 } }) : 0;
          const ok = kw.found || added > 0.02;
          return (
            <div key={kw.k} style={{ position: "absolute", left: 28, right: 28, top: 304 + i * 48, height: 40, display: "flex", alignItems: "center", gap: 12, ...fadeUp(f, s + 16 + i * 3, 14, 6) }}>
              {kw.found ? (
                <CheckBadge size={22} />
              ) : (
                <div style={{ position: "relative", width: 22, height: 22 }}>
                  <div style={{ position: "absolute", inset: 0, borderRadius: 99, border: `2px dashed ${C.lineStrong}`, opacity: 1 - added }} />
                  <div style={{ position: "absolute", inset: 0 }}>
                    <CheckBadge size={22} p={added} />
                  </div>
                </div>
              )}
              <span style={{ fontSize: 15.5, fontWeight: 500, color: ok ? C.ink : C.muted }}>{kw.k}</span>
              <span style={{ marginLeft: "auto", fontSize: 13.5, fontWeight: 600, color: kw.found ? C.faint : ok ? C.green : C.amber }}>
                {kw.found ? "Found" : ok ? "Added" : "Missing"}
              </span>
            </div>
          );
        })}

        <div style={{ position: "absolute", left: 28, right: 28, top: 556, height: 40, display: "flex", alignItems: "center", gap: 10, fontSize: 14.5, color: C.ink2 }}>
          {done < 1 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10, opacity: 1 - done }}>
              <Spinner size={18} />
              Rewriting 2 bullets with your real experience…
            </div>
          ) : null}
          <div style={{ position: "absolute", left: 0, display: "flex", alignItems: "center", gap: 10, opacity: done }}>
            <I.Check size={18} color={C.green} stroke={2.6} />
            2 bullets rewritten · 1 skill added · nothing invented
          </div>
        </div>

        <div style={{ position: "absolute", left: R.applyBtn.x, top: R.applyBtn.y, opacity: prog(f, T.tailorDone, 14) * 0.6 + 0.4 }}>
          <Button
            w={R.applyBtn.w}
            h={R.applyBtn.h}
            scale={pressScale(f, T.clickApply)}
            icon={<I.Sparkle size={17} color="#fff" />}
            iconRight={<I.ArrowRight size={17} color="#fff" stroke={2} />}
          >
            Apply with autofill
          </Button>
        </div>
      </Card>
    </div>
  );
};
