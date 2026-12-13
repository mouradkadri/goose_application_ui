"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef, useState, type ComponentType } from "react";

type Props<P extends Record<string, unknown>> = {
  component: ComponentType<P>;
  inputProps: P;
  width: number;
  height: number;
  frames: number;
  fps: number;
  /** frame shown as a still for reduced motion */
  still: number;
};

/**
 * Looping Remotion clip for landing page sections. Plays only while on screen;
 * reduced-motion users get the still frame.
 */
export function LoopPlayer<P extends Record<string, unknown>>({ component, inputProps, width, height, frames, fps, still }: Props<P>) {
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
      p.seekTo(still);
    } else if (inView) p.play();
    else p.pause();
  }, [reduced, inView, still]);

  return (
    <div ref={box} className="w-full">
      <Player
        ref={ref}
        component={component}
        inputProps={inputProps}
        durationInFrames={frames}
        fps={fps}
        compositionWidth={width}
        compositionHeight={height}
        loop
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
        style={{ width: "100%", aspectRatio: `${width} / ${height}`, display: "block" }}
      />
    </div>
  );
}
