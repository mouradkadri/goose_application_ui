import React from "react";
import { interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, SHADOW } from "../theme";
import { A, CONTENT_H, WIN } from "../geometry";
import { FILL, FillKey, T } from "../timeline";
import { CO } from "../data";
import { EASE, fadeUp, pressScale, prog, typed } from "../lib/anim";
import { I } from "../components/Icons";
import { CheckBadge, Chip, CompanyLogo, Spinner } from "../components/ui";
import { GooseHead } from "../components/Goose";

const NAVY = "#0F1B3D";
const fill = (k: FillKey) => FILL.find((x) => x.key === k)!;

/** Field on the company's ATS form; lights up while GooseJobs fills it. */
const Field: React.FC<{ k: FillKey; label: string; x: number; y: number; w: number; h?: number; multiline?: boolean }> = ({ k, label, x, y, w, h = 46, multiline }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fl = fill(k);
  const value = typed(fl.value, f, fl.start, fl.dur);
  const active = f >= fl.start - 2 && f < fl.start + fl.dur + 6;
  const ring = prog(f, fl.start - 2, 6) * (1 - prog(f, fl.start + fl.dur + 2, 10));
  const flash = prog(f, fl.start + fl.dur, 4) * (1 - prog(f, fl.start + fl.dur + 4, 16));
  const check = spring({ frame: f - (fl.start + fl.dur), fps, config: { damping: 12, stiffness: 220 } });
  const filled = f >= fl.start + fl.dur;

  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: C.ink2, height: 22 }}>
        {label} <span style={{ color: "#C0392B" }}>*</span>
      </div>
      <div
        style={{
          position: "relative",
          height: h,
          borderRadius: 9,
          background: interpolateColors(flash, [0, 1], ["#ffffff", C.accentSoft]),
          border: `1px solid ${ring > 0.5 ? C.accent : "#D7DAE0"}`,
          boxShadow: `0 0 0 ${4 * ring}px ${C.accentSoft}`,
          padding: multiline ? "11px 44px 11px 14px" : "0 40px 0 14px",
          display: "flex",
          alignItems: multiline ? "flex-start" : "center",
          fontSize: 15,
          lineHeight: 1.5,
          color: C.ink,
          overflow: "hidden",
          whiteSpace: multiline ? "normal" : "nowrap",
        }}
      >
        <span>
          {value}
          {active && !filled && <span style={{ display: "inline-block", width: 2, height: 17, background: C.accent, verticalAlign: "-3px", marginLeft: 1 }} />}
        </span>
        {filled && (
          <div style={{ position: "absolute", right: 12, top: multiline ? 12 : (h - 20) / 2 }}>
            <CheckBadge size={20} p={check} />
          </div>
        )}
      </div>
    </div>
  );
};

const ResumeDrop: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fl = fill("resume");
  const p = spring({ frame: f - fl.start, fps, config: { damping: 16, stiffness: 180 } });
  const ring = prog(f, fl.start - 2, 6) * (1 - prog(f, fl.start + fl.dur + 4, 10));
  const check = spring({ frame: f - (fl.start + fl.dur), fps, config: { damping: 12, stiffness: 220 } });
  const has = f >= fl.start;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: C.ink2, height: 22 }}>
        Resume / CV <span style={{ color: "#C0392B" }}>*</span>
      </div>
      <div
        style={{
          position: "relative",
          height: 60,
          borderRadius: 9,
          border: has ? `1px solid ${ring > 0.5 ? C.accent : "#D7DAE0"}` : "1.5px dashed #CDD1D8",
          boxShadow: `0 0 0 ${4 * ring}px ${C.accentSoft}`,
          background: has ? "#fff" : "#FAFBFC",
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          gap: 12,
          overflow: "hidden",
        }}
      >
        {!has ? (
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14.5, color: "#7A8090" }}>
            <I.Upload size={18} color="#9AA0AC" />
            Drop your file here or <span style={{ color: NAVY, fontWeight: 600 }}>browse</span>
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 10}px)` }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: "#FDECEA", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <I.File size={18} color="#D93025" />
            </div>
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 600, color: C.ink }}>{fl.value}</div>
              <div style={{ fontSize: 12.5, color: C.muted, display: "flex", alignItems: "center", gap: 5 }}>
                <I.Sparkle size={12} color={C.accent} /> Tailored version · 142 KB
              </div>
            </div>
          </div>
        )}
        {f >= fl.start + fl.dur && (
          <div style={{ position: "absolute", right: 12, top: 20 }}>
            <CheckBadge size={20} p={check} />
          </div>
        )}
      </div>
    </div>
  );
};

const ExtensionPanel: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: f - T.extIn, fps, config: { damping: 20, stiffness: 140 } });
  const doneCount = FILL.filter((x) => f >= x.start + x.dur).length;
  const pct = doneCount / FILL.length;
  const filling = f >= T.clickAutofill && f < T.fillDone;
  const ready = f >= T.fillDone;
  const submitted = f >= T.submitDone;

  const fp = (k: FillKey) => fill(k);
  const steps = [
    { label: "Personal details", start: T.clickAutofill + 2, end: fp("linkedin").start + fp("linkedin").dur },
    { label: "Resume · tailored version", start: fp("resume").start, end: fp("resume").start + fp("resume").dur },
    { label: "Screening question", start: fp("why").start, end: fp("why").start + fp("why").dur },
    { label: "Review & submit", start: T.fillDone, end: T.submitDone },
  ];

  const btnBg = ready ? C.greenSoft : filling ? C.accentSoft : C.ink;
  const btnFg = ready ? C.green : filling ? C.accentInk : "#fff";

  return (
    <div
      style={{
        position: "absolute",
        left: A.ext.x,
        top: A.ext.y,
        width: A.ext.w,
        height: A.ext.h,
        borderRadius: 18,
        background: "#fff",
        border: `1px solid ${C.line}`,
        boxShadow: SHADOW.pop,
        opacity: Math.min(1, inP * 1.3),
        transform: `translateX(${(1 - inP) * 40}px) scale(${0.97 + 0.03 * inP})`,
        transformOrigin: "top right",
        fontFamily: "inherit",
      }}
    >
      <div style={{ position: "absolute", left: 20, top: 17, right: 20, display: "flex", alignItems: "center", gap: 10 }}>
        <GooseHead size={30} />
        <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em", color: C.ink }}>GooseJobs</span>
        <Chip tone="accent" h={22} size={12}>
          Copilot
        </Chip>
        <div style={{ marginLeft: "auto" }}>
          <I.X size={18} color={C.faint} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 62, height: 1, background: C.line }} />
      <div style={{ position: "absolute", left: 20, top: 78, display: "flex", alignItems: "center", gap: 12 }}>
        <CompanyLogo co={CO.northwind} size={40} />
        <div>
          <div style={{ fontSize: 15.5, fontWeight: 600, color: C.ink }}>Senior ML Engineer</div>
          <div style={{ fontSize: 13, color: C.muted }}>Northwind · Remote (EU) · 94% match</div>
        </div>
      </div>

      <div style={{ position: "absolute", left: 20, right: 20, top: 140, display: "flex", justifyContent: "space-between", fontSize: 13.5 }}>
        <span style={{ color: C.muted }}>Autofill progress</span>
        <span style={{ color: C.ink, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
          {doneCount} / {FILL.length} fields
        </span>
      </div>
      <div style={{ position: "absolute", left: 20, right: 20, top: 164, height: 8, borderRadius: 99, background: C.sunken, overflow: "hidden" }}>
        <div style={{ width: `${pct * 100}%`, height: "100%", borderRadius: 99, background: ready ? C.green : C.accent }} />
      </div>

      {steps.map((st, i) => {
        const state = f >= st.end ? "done" : f >= st.start ? "active" : "idle";
        const check = spring({ frame: f - st.end, fps, config: { damping: 12, stiffness: 220 } });
        return (
          <div key={st.label} style={{ position: "absolute", left: 20, right: 20, top: 192 + i * 44, height: 36, display: "flex", alignItems: "center", gap: 12 }}>
            {state === "done" ? (
              <CheckBadge size={22} p={check} />
            ) : state === "active" ? (
              <Spinner size={22} />
            ) : (
              <div style={{ width: 22, height: 22, borderRadius: 99, border: `2px solid ${C.line}` }} />
            )}
            <span style={{ fontSize: 15, fontWeight: state === "idle" ? 500 : 600, color: state === "idle" ? C.muted : C.ink }}>{st.label}</span>
            {i === 1 && state !== "idle" && (
              <span style={{ marginLeft: "auto" }}>
                <Chip tone="accent" h={22} size={11.5}>
                  91 ATS
                </Chip>
              </span>
            )}
          </div>
        );
      })}

      <div
        style={{
          position: "absolute",
          left: A.extBtn.x,
          top: A.extBtn.y,
          width: A.extBtn.w,
          height: A.extBtn.h,
          borderRadius: 12,
          background: btnBg,
          color: btnFg,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 9,
          fontSize: 15.5,
          fontWeight: 600,
          transform: `scale(${pressScale(f, T.clickAutofill)})`,
          boxShadow: !filling && !ready ? "0 1px 2px rgba(20,20,22,0.2)" : "none",
        }}
      >
        {submitted ? (
          <>
            <I.Check size={18} color={C.green} stroke={2.6} /> Submitted — tracking it for you
          </>
        ) : ready ? (
          <>
            <I.Check size={18} color={C.green} stroke={2.6} /> All set — review & submit
          </>
        ) : filling ? (
          <>
            <Spinner size={17} /> Filling {doneCount}/{FILL.length}…
          </>
        ) : (
          <>
            <I.Sparkle size={17} color="#fff" /> Autofill application
          </>
        )}
      </div>
    </div>
  );
};

export const ApplyPage: React.FC = () => {
  const f = useCurrentFrame();
  const pin = prog(f, T.applyIn, 14);
  const pout = prog(f, T.trackerIn - 4, 14, EASE.inOut);
  const o = pin * (1 - pout);
  if (o <= 0.002) return null;

  const loading = f >= T.clickSubmit && f < T.submitDone;
  const success = f >= T.submitDone;
  const cx = A.card.x;
  const cy = A.card.y;
  const colW = (A.card.w - 72 - 16) / 2;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: WIN.w,
        height: CONTENT_H,
        background: "#F5F6F8",
        opacity: o,
        filter: o < 0.99 ? `blur(${(1 - o) * 5}px)` : undefined,
      }}
    >
      {/* company site header */}
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 60, background: "#fff", borderBottom: "1px solid #E6E8EC", display: "flex", alignItems: "center", padding: "0 40px", gap: 12 }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: NAVY, color: "#fff", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center" }}>N</div>
        <span style={{ fontSize: 18, fontWeight: 700, color: NAVY, letterSpacing: "-0.02em" }}>Northwind</span>
        <span style={{ fontSize: 15, color: "#7A8090", marginLeft: 6 }}>Careers</span>
        <div style={{ marginLeft: "auto", display: "flex", gap: 28, fontSize: 14.5, color: "#4B5163" }}>
          <span>Open roles</span>
          <span>Teams</span>
          <span>Life at Northwind</span>
        </div>
      </div>

      {/* form card */}
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          width: A.card.w,
          height: A.card.h,
          borderRadius: 14,
          background: "#fff",
          border: "1px solid #E6E8EC",
          boxShadow: "0 1px 3px rgba(15,27,61,0.05)",
          ...fadeUp(f, T.applyIn + 4, 18, 14),
        }}
      >
        <div style={{ position: "absolute", left: 36, top: 30 }}>
          <div style={{ fontSize: 25, fontWeight: 700, color: NAVY, letterSpacing: "-0.025em" }}>Senior ML Engineer</div>
          <div style={{ fontSize: 14.5, color: "#7A8090", marginTop: 4 }}>Engineering · Remote (EU) · Full-time</div>
        </div>
        <Field k="first" label="First name" x={36} y={112} w={colW} />
        <Field k="last" label="Last name" x={36 + colW + 16} y={112} w={colW} />
        <Field k="email" label="Email" x={36} y={196} w={A.card.w - 72} />
        <Field k="phone" label="Phone" x={36} y={280} w={colW} />
        <Field k="linkedin" label="LinkedIn profile" x={36 + colW + 16} y={280} w={colW} />
        <ResumeDrop x={36} y={364} w={A.card.w - 72} />
        <Field k="why" label="Why do you want to join Northwind?" x={36} y={464} w={A.card.w - 72} h={104} multiline />

        <div
          style={{
            position: "absolute",
            left: A.submit.x,
            top: A.submit.y,
            width: A.submit.w,
            height: A.submit.h,
            borderRadius: 10,
            background: success ? C.green : NAVY,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            fontSize: 15.5,
            fontWeight: 600,
            transform: `scale(${pressScale(f, T.clickSubmit)})`,
            boxShadow: "0 1px 2px rgba(15,27,61,0.25)",
          }}
        >
          {success ? (
            <>
              <I.Check size={18} color="#fff" stroke={2.8} /> Submitted
            </>
          ) : loading ? (
            <Spinner size={20} color="#fff" track="rgba(255,255,255,0.25)" />
          ) : (
            "Submit application"
          )}
        </div>
        <div style={{ position: "absolute", left: A.submit.x + A.submit.w + 18, top: A.submit.y + 15, fontSize: 13.5, color: "#7A8090" }}>
          By applying you agree to Northwind's privacy notice.
        </div>
      </div>

      {/* side info */}
      <div style={{ position: "absolute", left: A.ext.x + 4, top: A.ext.y + A.ext.h + 32, width: 400, fontSize: 14, color: "#7A8090", lineHeight: 1.6, ...fadeUp(f, T.applyIn + 10) }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", color: "#9AA0AC", marginBottom: 8 }}>ABOUT THE ROLE</div>
        Build retrieval and ranking systems used by millions of shoppers across Europe.
      </div>

      <ExtensionPanel />
    </div>
  );
};
