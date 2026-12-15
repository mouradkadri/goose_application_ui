"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True while at least `ratio` of the element is on screen. "Of the element" is measured
 * against what CAN be visible, min(element height, viewport height), so it still works for
 * an element taller than the screen. Used to start animations only when they can play in view.
 */
export function useMostlyVisible(ref: RefObject<Element | null>, ratio = 0.6) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const root = e.rootBounds?.height ?? window.innerHeight;
        const can = Math.min(e.boundingClientRect.height, root) || 1;
        setOn(e.isIntersecting && e.intersectionRect.height / can >= ratio);
      },
      { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, ratio]);
  return on;
}
