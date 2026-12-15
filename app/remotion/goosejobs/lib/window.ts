import { spring } from "remotion";
import { T } from "../timeline";
import { CHROME_H, SB_LOGO, WIN } from "../geometry";
import { LOGO } from "../components/Goose";
import { EASE, lerp, prog } from "./anim";

/** Browser-window entrance/exit — shared so the logo flight can land exactly on it. */
export const windowState = (f: number, fps: number) => {
  const enter = spring({ frame: f - T.winIn, fps, config: { damping: 22, stiffness: 90, mass: 1 } });
  const exit = prog(f, T.outro, 22, EASE.inOut);
  return {
    enter,
    exit,
    s: lerp(0.94, 1, enter) * lerp(1, 0.95, exit),
    ty: lerp(80, 0, enter) - exit * 24,
    opacity: Math.min(1, enter * 1.4) * (1 - exit),
  };
};

/** Canvas position + scale of the sidebar logo at frame f (follows the window transform). */
export const sidebarLogoOnCanvas = (f: number, fps: number) => {
  const w = windowState(f, fps);
  const lw = (SB_LOGO.h * LOGO.w) / LOGO.h;
  const lx = SB_LOGO.x + lw / 2;
  const ly = CHROME_H + SB_LOGO.y + SB_LOGO.h / 2;
  return {
    x: WIN.x + WIN.w / 2 + (lx - WIN.w / 2) * w.s,
    y: WIN.y + WIN.h / 2 + (ly - WIN.h / 2) * w.s + w.ty,
    h: SB_LOGO.h * w.s,
  };
};
