import { BOARD_COUNT } from "./boards";
import { HeroDemoLazy } from "./HeroDemoLazy";
import { HeroSideCards } from "./HeroSideCards";
import { WatchTourButton } from "./WatchTourButton";

/**
 * Centered hero: headline → sub → CTAs → demo (with chapters + full-screen tour).
 * The goose illustration is gone from here on purpose: the goose still lives in
 * the nav mark, the app's sidebar inside the demo, and the glove cursor.
 */
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gj-paper">
      {/* first screen: fills the viewport under the banner and nav; the demo's top edge peeks in as a teaser */}
      <div className="relative flex flex-col justify-center px-5 pb-14 pt-12 sm:pb-16 sm:pt-16 xl:min-h-[calc(100svh-180px)] xl:pb-24">
        <HeroSideCards />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="font-display text-[42px] font-bold leading-[1.02] tracking-[-0.025em] text-gj-ink sm:text-6xl lg:text-[76px]">
            Let the goose do the job hunting.
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-[17px] leading-relaxed text-gj-ink/75 sm:mt-7 sm:text-xl">
            GooseJobs searches {BOARD_COUNT} job boards, ranks every match against your resume, and tailors it for the ones you pick.
          </p>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:mt-11 sm:flex-row sm:items-center sm:gap-6">
            <a
              href="/register"
              className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
            >
              Start for free
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:translate-x-1">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <WatchTourButton />
          </div>

          <p className="mt-6 text-sm text-gj-muted">
            Free to start · No credit card ·{" "}
            <a href="/enter" className="font-medium text-gj-ink underline decoration-gj-ink/30 underline-offset-4 hover:decoration-gj-ink">
              Have an access code?
            </a>
          </p>
        </div>
      </div>

      <div id="how-it-works" className="gj-container scroll-mt-24 pb-16 sm:pb-24">
        <div className="relative mt-6 sm:mt-8">
          {/* the goose peeks over the demo's top edge */}
          <div aria-hidden className="pointer-events-none absolute -top-9 right-14 z-20 rotate-6 sm:-top-11 sm:right-28">
            <span className="absolute -left-12 -top-5 animate-gj-honk rounded-xl rounded-br-none border-2 border-gj-ink bg-white px-2 py-0.5 font-mono text-xs font-bold text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)] motion-reduce:hidden">
              honk!
            </span>
            <img src="/goose-head.png" alt="" width={72} height={72} className="size-14 drop-shadow-[3px_4px_0_var(--color-gj-ink)] sm:size-[72px]" />
          </div>
          <HeroDemoLazy />
        </div>
      </div>
    </section>
  );
}

