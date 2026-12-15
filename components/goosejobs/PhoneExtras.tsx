"use client";

import { useEffect, useState } from "react";
import { usePhone } from "./usePhone";

/**
 * Phones only (< 640px); renders nothing and attaches nothing on wider screens.
 *
 * 1. A slim sticky "Start free" bar: appears once the hero's "Start for free" button has scrolled
 *    off the top, and gets out of the way as soon as the final sign-up form (#start) comes into
 *    view. Sits above the iPhone home indicator (safe-area inset).
 * 2. CSS loops (logo marquee, the hero goose's honk bubbles) pause while their section is off
 *    screen, so a mid-range phone isn't animating what nobody sees. The Remotion players and the
 *    tailor demo already pause themselves.
 */
export function PhoneExtras() {
  const phone = usePhone();
  if (!phone) return null;
  return (
    <>
      <StickyStart />
      <PauseOffscreenLoops />
    </>
  );
}

function StickyStart() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>("[data-hero-cta]");
    const end = document.getElementById("start");
    let raf = 0;
    const check = () => {
      raf = 0;
      const pastHero = hero ? hero.getBoundingClientRect().bottom < 0 : window.scrollY > 600;
      const atEnd = end ? end.getBoundingClientRect().top < window.innerHeight : false;
      setShow(pastHero && !atEnd);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t-2 border-gj-ink bg-gj-paper/95 px-4 pt-2.5 backdrop-blur transition-transform duration-300 ease-out motion-reduce:transition-none ${
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "calc(0.625rem + env(safe-area-inset-bottom))" }}
      aria-hidden={!show}
    >
      <div className="flex items-center gap-3">
        <p className="min-w-0 flex-1 text-[13px] leading-snug text-gj-ink/75">
          <span className="block font-semibold text-gj-ink">Free to start</span>
          No credit card
        </p>
        <a
          href="/register"
          tabIndex={show ? undefined : -1}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border-2 border-gj-ink bg-gj-accent px-5 text-[16px] font-bold text-white shadow-[3px_4px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
        >
          Start free
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </a>
      </div>
    </div>
  );
}

const LOOPS = ".animate-gj-marquee, .gj-say, .gj-goose-honkloop .gj-goose-quack, .gj-goose-honkloop .gj-goose-idle";

function PauseOffscreenLoops() {
  useEffect(() => {
    const groups = new Map<Element, HTMLElement[]>();
    document.querySelectorAll<HTMLElement>(LOOPS).forEach((el) => {
      const root = el.closest("section") ?? el;
      groups.set(root, [...(groups.get(root) ?? []), el]);
    });
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        for (const el of groups.get(e.target) ?? []) el.style.animationPlayState = e.isIntersecting ? "" : "paused";
      }
    });
    groups.forEach((_, root) => io.observe(root));
    return () => {
      io.disconnect();
      groups.forEach((els) => els.forEach((el) => (el.style.animationPlayState = "")));
    };
  }, []);
  return null;
}
