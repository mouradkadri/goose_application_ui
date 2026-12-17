"use client";

import dynamic from "next/dynamic";
import { useAfterPageIdle } from "./useDeferredLoad";

// The Remotion player only runs in the browser — load it client-side and show the
// static poster (same frame, same size) until it's ready, so there's no layout shift.
const HeroDemoPlayer = dynamic(() => import("./HeroDemo").then((m) => m.HeroDemo), {
  ssr: false,
  loading: () => <PosterFallback />,
});

/**
 * The poster is the first frame, so visitors see the same picture either way. The
 * player (~500 KB of JS) only starts loading once the page has loaded and is idle,
 * or on the first tap/key, so it doesn't block the page from becoming usable.
 */
export function HeroDemoLazy() {
  const ready = useAfterPageIdle();
  return ready ? <HeroDemoPlayer /> : <PosterFallback />;
}

function PosterFallback() {
  return (
    // same width rule as HeroDemo, so swapping the poster for the player doesn't shift anything
    <div className="relative mx-auto w-full" style={{ maxWidth: "min(1180px, max(560px, calc((var(--fit-h) - 150px) * 1.792)))" }}>
      {/* phones: the same phone-shaped frame as HeroDemo (poster cropped to the job list), so nothing moves when the player arrives */}
      <div className="aspect-[1620/904] max-sm:relative overflow-hidden rounded-2xl border-2 border-gj-ink bg-white shadow-[5px_6px_0_var(--color-gj-ink)] sm:rounded-[22px] sm:shadow-[7px_9px_0_var(--color-gj-ink)] max-sm:aspect-[600/840] max-sm:mx-auto max-sm:max-w-[340px] max-sm:rounded-[34px] max-sm:border-[3px] max-sm:before:pointer-events-none max-sm:before:absolute max-sm:before:left-1/2 max-sm:before:top-2.5 max-sm:before:z-10 max-sm:before:h-[18px] max-sm:before:w-[78px] max-sm:before:-translate-x-1/2 max-sm:before:rounded-full max-sm:before:bg-gj-ink max-sm:before:content-['']">
        <img src="/goosejobs/hero-poster.webp" alt="GooseJobs dashboard showing ranked job matches" className="size-full object-cover max-sm:object-[24%_60%]" />
      </div>
      {/* chapter rail + caption, measured: 24 gap + 62 rail + 16 + 49 caption (2 lines) on sm+,
          24 + 55 + 16 + 73 (3 lines) on phones. HeroDemo's caption keeps the same min-height. */}
      <div className="h-[168px] sm:h-[151px]" />
    </div>
  );
}
