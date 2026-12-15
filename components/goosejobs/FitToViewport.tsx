"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/**
 * Scales a fixed-composition block so it fits the visible screen under the sticky nav.
 *
 *   s = min(1, slotWidth / designWidth, (viewportHeight - nav - 2rem - reserve) / designHeight)
 *
 * The child is laid out at its design size and scaled with transform: scale(s). The frame
 * (border, shadow, rounding via `frameClassName`) wraps the scaled box and takes its SCALED
 * size, so there is no empty gap and the outline keeps its real thickness.
 * Below `minScale` the `fallback` (stacked mobile layout) is rendered instead.
 * Before the first measurement the block is hidden but keeps its space (aspect-ratio box),
 * so nothing flashes or jumps. SSR-safe: the server renders that placeholder.
 */
type Props = {
  designWidth: number;
  designHeight: number;
  /** px to keep free besides the nav and the 2rem margin (e.g. a caption rendered with the block) */
  reserve?: number;
  /** fit the whole enclosing <section> (heading, text, padding) on screen, not just this block.
   *  The space above and below the block inside the section is measured and reserved. */
  fitSection?: boolean;
  /** decide the fallback on width alone (a short screen shrinks the block instead of switching) */
  fallbackByWidth?: boolean;
  /** with fitSection: never scale below this to make the section fit (keeps the content readable) */
  fitFloor?: number;
  minScale?: number;
  /** border + padding of the frame, both sides together, in px */
  framePad?: number;
  frameClassName?: string;
  frameStyle?: CSSProperties;
  fallback?: ReactNode;
  /** drawn behind/around the frame, in a box of the frame's scaled size (absolute children) */
  decor?: ReactNode;
  children: ReactNode;
};

const useIsoLayoutEffect = typeof window === "undefined" ? () => {} : useLayoutEffect;

function navHeight() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--nav-h").trim();
  const n = parseFloat(v);
  if (!n) return 64;
  return v.endsWith("rem") ? n * parseFloat(getComputedStyle(document.documentElement).fontSize) : n;
}

export function FitToViewport({
  designWidth,
  designHeight,
  reserve = 0,
  fitSection = false,
  fallbackByWidth = false,
  fitFloor = 0,
  minScale = 0.6,
  framePad = 0,
  frameClassName = "",
  frameStyle,
  fallback,
  decor,
  children,
}: Props) {
  const slot = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);
  const [widthScale, setWidthScale] = useState<number | null>(null);

  useIsoLayoutEffect(() => {
    const el = slot.current;
    if (!el) return;
    const measure = () => {
      const vh = window.visualViewport?.height ?? window.innerHeight;
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const w = el.clientWidth - framePad;
      let h = vh - navHeight() - 2 * rem - reserve - framePad;
      const section = fitSection ? el.closest("section") : null;
      if (section) {
        // everything in the section above this block (padding, heading, text, gap) + bottom padding;
        // none of it depends on the scale, so this cannot feed back into itself
        const above = el.getBoundingClientRect().top - section.getBoundingClientRect().top;
        // everything below the block (caption, padding): it moves with the block, so its height
        // does not depend on the scale either
        const below = section.getBoundingClientRect().bottom - el.getBoundingClientRect().bottom;
        h = vh - navHeight() - above - below - framePad;
      }
      let s = Math.min(1, w / designWidth, h / designHeight);
      if (section) s = Math.min(Math.max(s, fitFloor), w / designWidth);
      setScale(Math.max(0, Math.round(s * 1000) / 1000));
      setWidthScale(Math.min(1, w / designWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const sec = fitSection ? el.closest("section") : null;
    if (sec) ro.observe(sec);
    window.addEventListener("resize", measure);
    window.visualViewport?.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [designWidth, designHeight, reserve, framePad, fitSection, fitFloor]);

  // fallback only once measured: the server and first paint never guess.
  // The slot element never changes, so the ResizeObserver keeps watching the right node.
  const decider = fallbackByWidth ? widthScale : scale;
  const useFallback = decider !== null && decider < minScale && !!fallback;
  const s = scale ?? 1;
  return (
    <div ref={slot} className="w-full">
      {useFallback ? (
        fallback
      ) : (
        <div
          className="relative mx-auto"
          style={
            // placeholder before measuring: full width at the design aspect, invisible
            scale === null
              ? { visibility: "hidden", maxWidth: designWidth + framePad, aspectRatio: `${designWidth + framePad} / ${designHeight + framePad}` }
              : { width: designWidth * s + framePad, height: designHeight * s + framePad }
          }
        >
          {scale !== null && decor}
          <div className={`relative h-full w-full ${frameClassName}`} style={frameStyle}>
            {scale !== null && (
              <div style={{ width: designWidth * s, height: designHeight * s, overflow: "hidden" }}>
                <div style={{ width: designWidth, height: designHeight, transform: `scale(${s})`, transformOrigin: "0 0" }}>{children}</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
