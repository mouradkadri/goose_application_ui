"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState } from "react";
import { NIGHT as UPLOAD, NIGHT_STILL as UPLOAD_STILL, NightShiftDemo } from "@/app/remotion/goosejobs/NightShiftDemo";

/**
 * Loop for the daily-digest section: the goose's night shift (scores jobs overnight → 7:30 email).
 * Plays only while on screen; reduced-motion users get the finished frame as a still.
 */
export function UploadDemoPlayer() {
  const ref = useRef<PlayerRef>(null);
  const box = useRef<HTMLDivElement>(null);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setReduced(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    if (reduced) {
      p.pause();
      p.seekTo(UPLOAD_STILL);
    } else if (inView) p.play();
    else p.pause();
  }, [reduced, inView]);

  return (
    <div ref={box} className="w-full">
      <Player
        ref={ref}
        component={NightShiftDemo}
        durationInFrames={UPLOAD.frames}
        fps={UPLOAD.fps}
        compositionWidth={UPLOAD.w}
        compositionHeight={UPLOAD.h}
        loop
        initialFrame={0}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
        style={{ width: "100%", aspectRatio: `${UPLOAD.w} / ${UPLOAD.h}`, display: "block" }}
      />
    </div>
  );
}
