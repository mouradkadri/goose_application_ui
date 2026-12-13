import React from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND, C, SHADOW } from "../theme";
import { T } from "../timeline";
import { EASE, lerp, prog } from "../lib/anim";
import { sidebarLogoOnCanvas } from "../lib/window";
import { I } from "../components/Icons";
import { GooseLogo } from "../components/Goose";

const FLY = Easing.bezier(0.7, 0, 0.2, 1);

const INTRO_LOGO = { x: 960, y: 470, h: 300 };
const OUTRO_LOGO = { x: 960, y: 418, h: 280 };
const OUTRO_FLY = 36;

/** Logo rendered at a canvas center point, sized by height. */
const LogoAt: React.FC<{ x: number; y: number; h: number; style?: React.CSSProperties }> = ({ x, y, h, style }) => (
  <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0 }}>
    <div style={{ position: "absolute", transform: "translate(-50%, -50%)", ...style }}>
      <GooseLogo height={h} />
    </div>
  </div>
);

const Glow: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <div
    style={{
      position: "absolute",
      left: x - r,
      top: y - r,
      width: r * 2,
      height: r * 2,
      borderRadius: 999,
      opacity: o,
      background: `radial-gradient(circle, rgba(251,238,211,0.95) 0%, rgba(251,238,211,0.55) 35%, rgba(251,238,211,0) 70%)`,
    }}
  />
);

/**
 * Intro: the walking goose pops in, then flies into the sidebar
 * header as the app window rises — landing exactly on the sidebar logo.
 */
export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f >= T.logoLand) return null;

  const pop = spring({ frame: f - T.logoIn, fps, config: { damping: 11, stiffness: 140, mass: 0.9 } });
  const q = prog(f, T.logoFly, T.logoLand - T.logoFly, FLY);
  const target = sidebarLogoOnCanvas(f, fps);
  const x = lerp(INTRO_LOGO.x, target.x, q);
  const y = lerp(INTRO_LOGO.y, target.y, q);
  const h = lerp(INTRO_LOGO.h, target.h, q);
  const tagIn = prog(f, T.taglineIn, 18);
  const tagOut = prog(f, T.taglineOut, 12, EASE.inOut);

  return (
    <AbsoluteFill>
      <Glow x={INTRO_LOGO.x} y={INTRO_LOGO.y} r={330 * (0.7 + 0.3 * pop)} o={Math.min(1, pop) * (1 - prog(f, T.logoFly, 20))} />
      <LogoAt
        x={x}
        y={y + (1 - pop) * 40}
        h={h}
        style={{
          opacity: Math.min(1, pop * 2),
          transform: `translate(-50%, -50%) scale(${0.5 + 0.5 * pop}) rotate(${(1 - pop) * -10 + Math.sin(q * Math.PI) * -6}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: INTRO_LOGO.y + INTRO_LOGO.h / 2 + 34,
          textAlign: "center",
          fontSize: 30,
          fontWeight: 500,
          color: C.ink2,
          letterSpacing: "-0.015em",
          opacity: tagIn * (1 - tagOut),
          transform: `translateY(${(1 - tagIn) * 12 - tagOut * 8}px)`,
          filter: tagOut > 0 ? `blur(${tagOut * 6}px)` : undefined,
        }}
      >
        {BRAND.tagline}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Outro: the sidebar logo lifts out of the fading window, flies to
 * center, then the line + CTA land beneath it.
 */
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < T.outro) return null;

  const start = sidebarLogoOnCanvas(T.outro, fps);
  const q = prog(f, T.outro, OUTRO_FLY, FLY);
  const settle = spring({ frame: f - (T.outro + OUTRO_FLY - 4), fps, config: { damping: 9, stiffness: 160 } });
  const x = lerp(start.x, OUTRO_LOGO.x, q);
  const y = lerp(start.y, OUTRO_LOGO.y, q);
  const h = lerp(start.h, OUTRO_LOGO.h, q);
  const s0 = T.outro + OUTRO_FLY;
  const line = prog(f, s0 + 2, 20);
  const cta = spring({ frame: f - (s0 + 12), fps, config: { damping: 14, stiffness: 160 } });

  return (
    <AbsoluteFill>
      <Glow x={OUTRO_LOGO.x} y={OUTRO_LOGO.y} r={320} o={prog(f, s0 - 12, 24)} />
      <LogoAt
        x={x}
        y={y}
        h={h}
        style={{ transform: `translate(-50%, -50%) rotate(${Math.sin(q * Math.PI) * 8}deg) scale(${1 + 0.04 * Math.sin(settle * Math.PI)})` }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: OUTRO_LOGO.y + OUTRO_LOGO.h / 2 + 30, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: C.ink, letterSpacing: "-0.03em", opacity: line, transform: `translateY(${(1 - line) * 12}px)` }}>
          {BRAND.outroLine}
        </div>
        <div
          style={{
            marginTop: 26,
            display: "flex",
            alignItems: "center",
            gap: 10,
            height: 58,
            padding: "0 28px",
            borderRadius: 999,
            background: C.ink,
            color: "#fff",
            fontSize: 19,
            fontWeight: 600,
            boxShadow: `4px 5px 0 ${C.accent}, ${SHADOW.lift}`,
            opacity: Math.min(1, cta * 1.4),
            transform: `translateY(${(1 - cta) * 16}px) scale(${0.94 + 0.06 * cta})`,
          }}
        >
          {BRAND.cta}
          <I.ArrowRight size={18} color="#fff" stroke={2.2} />
        </div>
        {BRAND.siteUrl ? <div style={{ marginTop: 16, fontSize: 16, color: C.muted, opacity: prog(f, s0 + 22, 16) }}>{BRAND.siteUrl}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
