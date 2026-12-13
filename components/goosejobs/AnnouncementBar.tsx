"use client";

import { useEffect, useState } from "react";

type Props = {
  /** bump the id when the message changes so people who dismissed the old one see the new one */
  id?: string;
  badge?: string;
  text?: string;
  /** shown on phones instead of `text` */
  shortText?: string;
  cta?: string;
  href?: string;
};

/**
 * Thin announcement bar above the nav (Simplify-style), dismissible.
 * The whole message is one link; the × is separate.
 */
export function AnnouncementBar({
  id = "daily-digest-v1",
  badge = "Free",
  text = "Daily digest: your best new matches, ranked against your resume, in your inbox every morning.",
  shortText = "Your best matches, every morning",
  cta = "Turn it on",
  href = "/register",
}: Props) {
  const storageKey = `gj-banner-dismissed:${id}`;
  const [hidden, setHidden] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey)) setHidden(true);
    } catch {
      /* private mode */
    }
  }, [storageKey]);

  if (hidden) return null;

  const dismiss = () => {
    setLeaving(true);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      /* ignore */
    }
    window.setTimeout(() => setHidden(true), 220);
  };

  return (
    <div
      className={`relative z-50 overflow-hidden border-b border-gj-ink/10 bg-goose-teal-soft text-gj-ink transition-[max-height,opacity] duration-200 ${
        leaving ? "max-h-0 opacity-0" : "max-h-14 opacity-100"
      }`}
    >
      <a
        href={href}
        className="group mx-auto flex h-11 max-w-6xl items-center justify-center gap-2.5 px-12 text-[13px] sm:gap-3 sm:text-sm"
      >
        <span className="shrink-0 rounded-full border border-gj-ink/25 bg-paper px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em] text-gj-accent-ink">
          {badge}
        </span>
        <span className="min-w-0 truncate text-gj-ink/75">
          <span className="hidden sm:inline">{text}</span>
          <span className="sm:hidden">{shortText}</span>
        </span>
        <span className="hidden shrink-0 items-center gap-1 font-semibold text-gj-accent-ink underline-offset-4 group-hover:underline sm:inline-flex">
          {cta}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-200 group-hover:translate-x-0.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-gj-accent-ink sm:hidden">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </a>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss announcement"
        className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-gj-ink/65 transition hover:bg-gj-ink/5 hover:text-gj-ink focus-visible:outline-2 focus-visible:outline-gj-accent sm:right-4"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
