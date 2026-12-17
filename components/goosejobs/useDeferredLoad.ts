"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Delays heavy client-only code (the Remotion players, ~500 KB of JS) until it
 * no longer competes with page start-up. Measured on a throttled phone, loading
 * them during start-up was most of the page's blocking time.
 */

const INTERACTION_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

/**
 * True once the page has finished loading and the browser is idle (at most
 * `maxWaitMs` after load), or as soon as the visitor interacts.
 */
export function useAfterPageIdle(maxWaitMs = 3000): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const go = () => setReady(true);

    const scheduleIdle = () => {
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(go, { timeout: maxWaitMs });
      } else {
        timerId = setTimeout(go, Math.min(maxWaitMs, 1500));
      }
    };

    if (document.readyState === "complete") scheduleIdle();
    else window.addEventListener("load", scheduleIdle, { once: true });
    for (const e of INTERACTION_EVENTS) window.addEventListener(e, go, { once: true, passive: true });

    return () => {
      window.removeEventListener("load", scheduleIdle);
      for (const e of INTERACTION_EVENTS) window.removeEventListener(e, go);
      if (idleId !== undefined && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      if (timerId !== undefined) clearTimeout(timerId);
    };
  }, [ready, maxWaitMs]);

  return ready;
}

/** True (and stays true) once `ref` comes within `margin` of the viewport. */
export function useNearViewport(ref: RefObject<Element | null>, margin = "600px"): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (near || !el) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: margin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin, near]);

  return near;
}
