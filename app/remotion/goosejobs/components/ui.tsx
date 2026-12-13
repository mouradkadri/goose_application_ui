import React from "react";
import { useCurrentFrame } from "remotion";
import { C, SHADOW } from "../theme";
import type { Co } from "../data";

export const Wordmark: React.FC<{ size?: number; color?: string }> = ({ size = 18, color = C.ink }) => (
  <span style={{ fontSize: size, fontWeight: 700, letterSpacing: "-0.03em", color }}>
    Goose<span style={{ color: C.accent }}>Jobs</span>
  </span>
);

export const CompanyLogo: React.FC<{ co: Co; size?: number }> = ({ co, size = 48 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.27,
      background: `linear-gradient(150deg, ${co.c1}, ${co.c2})`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#fff",
      fontWeight: 700,
      fontSize: size * 0.42,
      letterSpacing: "-0.02em",
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 2px rgba(20,20,22,0.10)",
      flexShrink: 0,
    }}
  >
    {co.letter}
  </div>
);

export const Ring: React.FC<{
  value: number; // 0-100
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
}> = ({ value, size = 60, stroke = 5, color = C.green, track = C.line, children }) => {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", display: "block" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - Math.max(0, Math.min(100, value)) / 100)}
          strokeLinecap="round"
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const Chip: React.FC<{
  children: React.ReactNode;
  tone?: "neutral" | "accent" | "green" | "amber" | "blue" | "violet" | "dark";
  h?: number;
  size?: number;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, tone = "neutral", h = 28, size = 13.5, icon, style }) => {
  const map = {
    neutral: { bg: C.sunken, fg: C.ink2, bd: "transparent" },
    accent: { bg: C.accentSoft, fg: C.accentInk, bd: "transparent" },
    green: { bg: C.greenSoft, fg: C.green, bd: "transparent" },
    amber: { bg: C.amberSoft, fg: C.amber, bd: "transparent" },
    blue: { bg: C.blueSoft, fg: C.blue, bd: "transparent" },
    violet: { bg: C.violetSoft, fg: C.violet, bd: "transparent" },
    dark: { bg: C.ink, fg: "#fff", bd: "transparent" },
  }[tone];
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        height: h,
        padding: `0 ${h * 0.4}px`,
        borderRadius: 999,
        background: map.bg,
        color: map.fg,
        border: `1px solid ${map.bd}`,
        fontSize: size,
        fontWeight: 500,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon}
      {children}
    </div>
  );
};

export const Button: React.FC<{
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "accent";
  w?: number | string;
  h?: number;
  scale?: number;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, variant = "primary", w, h = 44, scale = 1, icon, iconRight, style }) => {
  const v = {
    primary: { bg: C.ink, fg: "#fff", bd: C.ink, sh: "0 1px 2px rgba(20,20,22,0.2), inset 0 1px 0 rgba(255,255,255,0.12)" },
    secondary: { bg: "#fff", fg: C.ink, bd: C.lineStrong, sh: SHADOW.xs },
    accent: { bg: C.accent, fg: "#fff", bd: C.accent, sh: "0 1px 2px rgba(194,65,12,0.3), inset 0 1px 0 rgba(255,255,255,0.2)" },
  }[variant];
  return (
    <div
      style={{
        width: w,
        height: h,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        padding: w ? 0 : "0 18px",
        borderRadius: 12,
        background: v.bg,
        color: v.fg,
        border: `1px solid ${v.bd}`,
        boxShadow: v.sh,
        fontSize: 15.5,
        fontWeight: 600,
        letterSpacing: "-0.01em",
        transform: `scale(${scale})`,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {icon}
      {children}
      {iconRight}
    </div>
  );
};

export const Spinner: React.FC<{ size?: number; color?: string; track?: string }> = ({ size = 18, color = C.accent, track = C.line }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", transform: `rotate(${f * 14}deg)`, flexShrink: 0 }}>
      <circle cx="12" cy="12" r="9" stroke={track} strokeWidth="3" fill="none" />
      <path d="M12 3a9 9 0 0 1 9 9" stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  );
};

/** Filled check badge with a pop-in scale (pass p: 0→1) */
export const CheckBadge: React.FC<{ size?: number; p?: number; color?: string }> = ({ size = 22, p = 1, color = C.green }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 999,
      background: color,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transform: `scale(${p})`,
      opacity: Math.min(1, p * 1.5),
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  </div>
);

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      position: "absolute",
      background: C.surface,
      border: `1px solid ${C.line}`,
      borderRadius: 16,
      boxShadow: SHADOW.card,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Avatar: React.FC<{ initials: string; size?: number }> = ({ initials, size = 34 }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 999,
      background: "linear-gradient(150deg, #EBA57C, #DA7F4B)",
      color: "#fff",
      fontSize: size * 0.38,
      fontWeight: 600,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {initials}
  </div>
);
