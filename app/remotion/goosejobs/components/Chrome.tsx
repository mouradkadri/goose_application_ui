import React from "react";
import { AbsoluteFill, interpolateColors, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, C, SHADOW } from "../theme";
import { CHROME_H, CONTENT_H, SB_LOGO, SIDEBAR_W, WIN } from "../geometry";
import { CAPTIONS, EMBED, T, navStepsFor, urlsFor } from "../timeline";
import { useVariant } from "../variant";
import { EASE, prog } from "../lib/anim";
import { I } from "./Icons";
import { Avatar, CheckBadge, Wordmark } from "./ui";
import { GooseHead, GooseLogo } from "./Goose";

// ── Backdrop ────────────────────────────────────────────────
export const Backdrop: React.FC = () => {
  const f = useCurrentFrame();
  const d = Math.sin(f / 80) * 4;
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 700px at ${18 + d}% 8%, rgba(218,127,75,0.12), transparent 65%),
                       radial-gradient(1000px 800px at ${86 - d}% 96%, rgba(162,186,179,0.28), transparent 65%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(20,20,22,0.075) 1px, transparent 1.2px)",
          backgroundSize: "26px 26px",
          WebkitMaskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 85%)",
          maskImage: "radial-gradient(ellipse 75% 70% at 50% 50%, black 30%, transparent 85%)",
        }}
      />
    </AbsoluteFill>
  );
};

// ── Browser top bar ─────────────────────────────────────────
export const BrowserBar: React.FC = () => {
  const f = useCurrentFrame();
  const URLS = urlsFor(useVariant());
  let idx = 0;
  for (let i = 0; i < URLS.length; i++) if (f >= URLS[i].at) idx = i;
  const cur = URLS[idx];
  const prev = idx > 0 ? URLS[idx - 1] : null;
  const t = idx > 0 ? prog(f, cur.at, 12) : 1;
  const onExternal = f >= T.applyIn && f < T.trackerIn;
  const extGlow = onExternal ? prog(f, T.extIn - 6, 12) * (1 - prog(f, T.trackerIn - 10, 10)) : 0;

  const urlLine = (u: (typeof URLS)[number], o: number, y: number) => (
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: o, transform: `translateY(${y}px)` }}>
      <I.Lock size={13} color={C.faint} stroke={2} />
      <span style={{ fontSize: 14, color: C.ink2 }}>
        {u.host === "app" ? BRAND.appDomain : u.host}
        <span style={{ color: C.faint }}>{u.path}</span>
      </span>
    </div>
  );

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: WIN.w,
        height: CHROME_H,
        background: "#F7F6F3",
        borderBottom: `1px solid ${C.line}`,
        display: "flex",
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", gap: 8, marginLeft: 20 }}>
        {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
          <div key={c} style={{ width: 12, height: 12, borderRadius: 999, background: c, boxShadow: "inset 0 0 0 0.5px rgba(0,0,0,0.12)" }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 14, marginLeft: 28, color: C.faint }}>
        <I.ChevronLeft size={18} />
        <I.ChevronRight size={18} />
        <I.Refresh size={16} />
      </div>
      <div
        style={{
          position: "absolute",
          left: (WIN.w - 560) / 2,
          top: 10,
          width: 560,
          height: 32,
          borderRadius: 9,
          background: "#fff",
          border: `1px solid ${C.line}`,
          overflow: "hidden",
        }}
      >
        {prev && t < 1 && urlLine(prev, Math.max(0, 1 - t * 2), -6 * t)}
        {urlLine(cur, idx > 0 ? Math.max(0, t * 2 - 1) : 1, 6 * (1 - t))}
      </div>
      <div style={{ position: "absolute", right: 18, top: 11, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative", borderRadius: 999, boxShadow: `0 0 0 ${4 * extGlow}px ${C.accentLine}` }}>
          <GooseHead size={28} />
        </div>
        <Avatar initials="AM" size={28} />
      </div>
    </div>
  );
};

// ── Sidebar ─────────────────────────────────────────────────
const NAV: { label: string; icon: (p: { size?: number; color?: string }) => React.ReactElement; badge?: string; badgeAfter?: { at: number; value: string } }[] = [
  { label: "Matches", icon: I.Briefcase, badge: "12" },
  { label: "Companies", icon: I.Building },
  { label: "Resume", icon: I.File },
  { label: "Tracker", icon: I.Board, badge: "9", badgeAfter: { at: T.newCard + 4, value: "10" } },
];
const NAV_Y = 104;
const NAV_STEP = 44;

export const Sidebar: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const embed = useVariant() === "embed";
  let active = 0;
  let prevTo = 0;
  for (const s of navStepsFor(embed ? "embed" : "full")) {
    const sp = spring({ frame: f - s.at, fps, config: { damping: 22, stiffness: 180 } });
    active += sp * (s.to - prevTo);
    prevTo = s.to;
  }

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: SIDEBAR_W, height: CONTENT_H, background: C.sidebar, borderRight: `1px solid ${C.line}` }}>
      <div style={{ position: "absolute", left: SB_LOGO.x, top: SB_LOGO.y, height: SB_LOGO.h, display: "flex", alignItems: "center", gap: 10 }}>
        {/* hidden while the intro/outro copy of the logo is flying */}
        <GooseLogo height={SB_LOGO.h} style={{ opacity: embed || (f >= T.logoLand && f < T.outro) ? 1 : 0 }} />
        <Wordmark size={19} />
      </div>

      <div style={{ position: "absolute", left: 24, top: 80, fontSize: 11.5, fontWeight: 600, letterSpacing: "0.08em", color: C.faint }}>WORKSPACE</div>

      {/* sliding active pill */}
      <div
        style={{
          position: "absolute",
          left: 12,
          top: NAV_Y + active * NAV_STEP,
          width: SIDEBAR_W - 24,
          height: 40,
          borderRadius: 10,
          background: "#fff",
          border: `1px solid ${C.line}`,
          boxShadow: SHADOW.xs,
        }}
      />
      {NAV.map((n, i) => {
        const w = Math.max(0, 1 - Math.abs(active - i));
        const color = interpolateColors(w, [0, 1], [C.muted, C.ink]);
        const Icon = n.icon;
        return (
          <div
            key={n.label}
            style={{ position: "absolute", left: 12, top: NAV_Y + i * NAV_STEP, width: SIDEBAR_W - 24, height: 40, display: "flex", alignItems: "center", padding: "0 12px", gap: 12, color }}
          >
            <Icon size={18} color={interpolateColors(w, [0, 1], [C.faint, C.accent])} />
            <span style={{ fontSize: 15, fontWeight: w > 0.5 ? 600 : 500 }}>{n.label}</span>
            {n.badge && (
              <span style={{ marginLeft: "auto", fontSize: 12, fontWeight: 600, color: C.muted, background: C.sunken, borderRadius: 999, padding: "2px 8px", fontVariantNumeric: "tabular-nums" }}>
                {n.badgeAfter && f >= n.badgeAfter.at && !(embed && f >= EMBED.resetAt) ? n.badgeAfter.value : n.badge}
              </span>
            )}
          </div>
        );
      })}

      {/* extension status */}
      <div
        style={{
          position: "absolute",
          left: 12,
          bottom: 84,
          width: SIDEBAR_W - 24,
          borderRadius: 12,
          background: "#fff",
          border: `1px solid ${C.line}`,
          padding: "12px 14px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600, color: C.ink }}>
          <span style={{ width: 8, height: 8, borderRadius: 99, background: C.green, boxShadow: `0 0 0 3px ${C.greenSoft}` }} />
          Copilot connected
        </div>
        <div style={{ fontSize: 12.5, color: C.muted, marginTop: 4 }}>Autofill ready in Chrome</div>
      </div>

      <div style={{ position: "absolute", left: 20, bottom: 22, display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar initials="AM" size={34} />
        <div>
          <div style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>Alex Martin</div>
          <div style={{ fontSize: 12.5, color: C.muted }}>ML Engineer</div>
        </div>
      </div>
    </div>
  );
};

// ── Captions (outside camera) ───────────────────────────────
export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {CAPTIONS.map((c) => {
        const pin = prog(f, c.from, 14);
        const pout = prog(f, c.to, 12, EASE.inOut);
        const o = pin * (1 - pout);
        if (o <= 0.002) return null;
        return (
          <div
            key={c.n}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 990,
              display: "flex",
              justifyContent: "center",
              opacity: o,
              transform: `translateY(${(1 - pin) * 10 - pout * 6}px)`,
              filter: o < 0.98 ? `blur(${(1 - o) * 4}px)` : undefined,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                height: 48,
                padding: "0 22px 0 8px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.94)",
                border: `1px solid ${C.line}`,
                boxShadow: SHADOW.lift,
              }}
            >
              <div style={{ width: 32, height: 32, borderRadius: 999, background: C.ink, color: "#fff", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {c.n}
              </div>
              <span style={{ fontSize: 19, fontWeight: 500, color: C.ink, letterSpacing: "-0.01em" }}>{c.text}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ── Toast (inside window) ───────────────────────────────────
export const Toast: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const embed = useVariant() === "embed";
  const out = embed ? prog(f, EMBED.resetAt, 12) : 0;
  if (f < T.toastIn || out >= 1) return null;
  const p = spring({ frame: f - T.toastIn, fps, config: { damping: 18, stiffness: 160 } });
  const check = spring({ frame: f - T.toastIn - 6, fps, config: { damping: 12, stiffness: 220 } });
  return (
    <div
      style={{
        position: "absolute",
        right: 24,
        bottom: 24,
        width: 430,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "16px 18px",
        borderRadius: 14,
        background: C.ink,
        color: "#fff",
        boxShadow: SHADOW.pop,
        opacity: Math.min(1, p * 1.4) * (1 - out),
        transform: `translateY(${(1 - p) * 28 + out * 16}px) scale(${0.96 + 0.04 * p})`,
      }}
    >
      <CheckBadge size={30} p={check} />
      <div>
        <div style={{ fontSize: 15.5, fontWeight: 600 }}>Application sent to Northwind</div>
        <div style={{ fontSize: 13.5, color: "rgba(255,255,255,0.62)", marginTop: 2 }}>Goose will nudge you to follow up on Dec 19</div>
      </div>
    </div>
  );
};

export { CHROME_H };
