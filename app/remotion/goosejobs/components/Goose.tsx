import React from "react";
import { staticFile } from "remotion";
import { Gif } from "@remotion/gif";
import { C } from "../theme";

// ─────────────────────────────────────────────────────────────
// The real GooseJobs logo — an animated GIF in /public.
// The GIF is frame-synced to the Remotion timeline, so every
// instance shows the same walk-cycle frame at the same time.
// If you export a larger GIF later, keep the aspect ratio and
// update LOGO.w / LOGO.h (and HEAD if the art moves).
// ─────────────────────────────────────────────────────────────

export const LOGO = {
  src: "goosejobs/goose-logo.gif",
  w: 169,
  h: 177,
};

/** Goose head inside the source GIF (used for small circular icons) */
const HEAD = { cx: 94, cy: 55, r: 24 };

/** Full animated logo (goose + "GOOSE JOBS" + cloud), sized by height. */
export const GooseLogo: React.FC<{ height: number; style?: React.CSSProperties }> = ({ height, style }) => {
  const width = Math.round((height * LOGO.w) / LOGO.h);
  return (
    <div style={{ width, height, flexShrink: 0, ...style }}>
      <Gif src={staticFile(LOGO.src)} width={width} height={height} fit="contain" />
    </div>
  );
};

/** Circular crop of the goose's head — for avatars and icons ≤ 40px. */
export const GooseHead: React.FC<{ size?: number; ring?: boolean; style?: React.CSSProperties }> = ({ size = 28, ring = true, style }) => {
  const k = size / (HEAD.r * 2);
  const w = LOGO.w * k;
  const h = LOGO.h * k;
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        borderRadius: 999,
        overflow: "hidden",
        background: C.cream,
        boxShadow: ring ? `0 0 0 ${Math.max(1, size / 22)}px ${C.ink}` : undefined,
        flexShrink: 0,
        ...style,
      }}
    >
      <div style={{ position: "absolute", left: -(HEAD.cx - HEAD.r) * k, top: -(HEAD.cy - HEAD.r) * k, width: w, height: h }}>
        <Gif src={staticFile(LOGO.src)} width={w} height={h} fit="fill" />
      </div>
    </div>
  );
};
