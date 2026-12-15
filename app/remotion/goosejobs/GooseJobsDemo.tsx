import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT } from "./fonts";
import { C, SHADOW } from "./theme";
import { CHROME_H, CONTENT_H, CONTENT_W, EMBED_VIEW, SIDEBAR_W, WIN } from "./geometry";
import { CAMERA } from "./timeline";
import { cameraAt, cameraTransform } from "./lib/anim";
import { windowState } from "./lib/window";
import { Variant, VariantContext, useVariant } from "./variant";
import { Backdrop, BrowserBar, Captions, Sidebar, Toast } from "./components/Chrome";
import { Cursor } from "./components/Cursor";
import { Intro, Outro } from "./scenes/IntroOutro";
import { MatchesView } from "./scenes/MatchesView";
import { JobView } from "./scenes/JobView";
import { ResumeView } from "./scenes/ResumeView";
import { ApplyPage } from "./scenes/ApplyPage";
import { TrackerView } from "./scenes/TrackerView";
import { PHONE_VIEW, PhoneContext, phoneCamera } from "./phone";

const AppWindow: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const embed = useVariant() === "embed";
  const w = windowState(f, fps);
  // In the hero embed the window *is* the frame: no entrance, no exit, no chrome shadow.
  const { s, ty, exit, opacity } = embed ? { s: 1, ty: 0, exit: 0, opacity: 1 } : w;
  if (opacity <= 0.002) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: WIN.x,
        top: WIN.y,
        width: WIN.w,
        height: WIN.h,
        borderRadius: embed ? 0 : 16,
        background: C.window,
        boxShadow: embed ? "none" : SHADOW.window,
        border: embed ? "none" : `1px solid ${C.line}`,
        overflow: "hidden",
        opacity,
        transform: `translateY(${ty}px) scale(${s})`,
        filter: exit > 0 ? `blur(${exit * 8}px)` : undefined,
      }}
    >
      <BrowserBar />
      <div style={{ position: "absolute", left: 0, top: CHROME_H, width: WIN.w, height: CONTENT_H }}>
        <Sidebar />
        <div style={{ position: "absolute", left: SIDEBAR_W, top: 0, width: CONTENT_W, height: CONTENT_H, background: C.content, overflow: "hidden" }}>
          <MatchesView />
          <JobView />
          <ResumeView />
          <TrackerView />
        </div>
        {/* external company site — covers the whole window, sidebar included */}
        <ApplyPage />
      </div>
      <Toast />
    </div>
  );
};

/**
 * <GooseJobsDemo />               → 1920×1080 marketing video
 * <GooseJobsDemo variant="embed"/> → 1620×904 window-only loop for the website hero
 * <GooseJobsDemo variant="embed" phone/> → 600×840 portrait framing of the same loop, for phones (phone.ts)
 */
export const GooseJobsDemo: React.FC<{ variant?: Variant; phone?: boolean }> = ({ variant = "full", phone = false }) => {
  const f = useCurrentFrame();
  const embed = variant === "embed";
  const usePhone = embed && phone;
  const view = usePhone ? PHONE_VIEW : embed ? EMBED_VIEW : undefined;
  const cam = usePhone ? phoneCamera(f) : cameraAt(f, CAMERA, view);
  return (
    <PhoneContext.Provider value={usePhone}>
    <VariantContext.Provider value={variant}>
      <AbsoluteFill
        style={{
          backgroundColor: embed ? C.window : C.bg,
          fontFamily: FONT,
          color: C.ink,
          WebkitFontSmoothing: "antialiased",
          fontFeatureSettings: '"cv11", "ss03"',
          overflow: "hidden",
        }}
      >
        {!embed && <Backdrop />}
        <AbsoluteFill style={{ transformOrigin: "0 0", transform: cameraTransform(cam, view) }}>
          <AppWindow />
          <Cursor />
        </AbsoluteFill>
        {!embed && (
          <>
            {/* intro/outro sit above the window so the logo can fly into / out of the sidebar */}
            <Intro />
            <Captions />
            <Outro />
          </>
        )}
      </AbsoluteFill>
    </VariantContext.Provider>
    </PhoneContext.Provider>
  );
};
