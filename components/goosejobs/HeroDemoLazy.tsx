"use client";

import dynamic from "next/dynamic";

// The Remotion player only runs in the browser — load it client-side and show the
// static poster (same frame, same size) until it's ready, so there's no layout shift.
export const HeroDemoLazy = dynamic(() => import("./HeroDemo").then((m) => m.HeroDemo), {
  ssr: false,
  loading: () => <PosterFallback />,
});

function PosterFallback() {
  return (
    <div className="relative mx-auto w-full max-w-[1180px]">
      <div className="aspect-[1620/904] overflow-hidden rounded-2xl border-2 border-gj-ink bg-white shadow-[5px_6px_0_var(--color-gj-ink)] sm:rounded-[22px] sm:shadow-[7px_9px_0_var(--color-gj-ink)]">
        <img src="/goosejobs/hero-poster.webp" alt="GooseJobs dashboard showing ranked job matches" className="size-full object-cover" />
      </div>
      <div className="mt-6 h-[62px]" />
    </div>
  );
}
