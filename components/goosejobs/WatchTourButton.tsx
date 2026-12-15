"use client";

import { openTour } from "./tour";

export function WatchTourButton({ className = "", chapter = 0 }: { className?: string; chapter?: number }) {
  return (
    <button
      type="button"
      onClick={() => openTour(chapter)}
      className={`group inline-flex h-12 items-center justify-center gap-2.5 rounded-xl px-4 text-[16px] max-sm:h-[52px] max-sm:text-[17px] font-semibold text-gj-ink transition hover:bg-gj-ink/5 ${className}`}
    >
      <span className="grid size-7 place-items-center rounded-full border-2 border-gj-ink text-gj-ink transition group-hover:border-gj-accent group-hover:bg-gj-accent group-hover:text-white">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
          <path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.2-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z" />
        </svg>
      </span>
      <span className="underline decoration-gj-ink/25 underline-offset-4 group-hover:decoration-gj-ink">Watch the 30-second tour</span>
    </button>
  );
}
