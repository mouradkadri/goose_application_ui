import { BOARD_COUNT } from "./boards";
import { GooseHead } from "@/components/goosejobs/GooseHead";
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
      <div className="relative flex flex-col justify-center px-5 pb-14 pt-12 sm:pb-16 sm:pt-16 xl:min-h-[calc(100svh-180px)] xl:pb-24 short:pb-10 short:pt-8 short:xl:pb-14">
        <HeroSideCards />
        <div className="relative mx-auto max-w-3xl text-center">
          <h1 className="gj-h1">
            Let the goose do the job hunting.
          </h1>
          <p className="mx-auto mt-5 max-w-[34rem] text-[17px] leading-relaxed text-gj-ink/75 sm:mt-7 sm:text-xl short:sm:mt-5">
            GooseJobs searches {BOARD_COUNT} job boards, ranks every match against your resume, and tailors it for the ones you pick.
          </p>

          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:mt-11 short:sm:mt-8 sm:flex-row sm:items-center sm:gap-6">
            <a
              href="/register"
              data-hero-cta
              className="group inline-flex h-14 max-sm:h-[60px] max-sm:text-[18px] items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)]"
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
            <a href="/login" className="gj-tap max-sm:relative font-medium text-gj-ink underline decoration-gj-ink/30 underline-offset-4 hover:decoration-gj-ink">
              Already have an account?
            </a>
          </p>
        </div>
      </div>

      <div id="how-it-works" className="gj-container pb-[var(--section-y)]">
        <div className="relative mt-6 sm:mt-8">
          {/* the goose peeks over the demo's top edge */}
          <div aria-hidden className="pointer-events-none absolute -top-9 right-14 z-20 rotate-6 sm:-top-11 sm:right-28">
            {/* one line per honk (7 s each, 21 s round): the three things the hero promises.
                Each line is its own bubble, sized to its text; they take turns (gj-say in goosejobs-hero.css) */}
            {[`I search ${BOARD_COUNT} boards.`, "Best matches on top.", "Then I tailor your resume."].map((line, i) => (
              <span
                key={line}
                className="gj-say absolute -top-6 right-[calc(100%-14px)] origin-bottom-right whitespace-nowrap rounded-xl rounded-br-none border-2 border-gj-ink bg-white px-2 py-0.5 font-mono text-xs font-bold text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)] motion-reduce:hidden short:hidden"
                style={{ animationDelay: `${-((3 - i) % 3) * 7}s` }}
              >
                {line}
              </span>
            ))}
            <GooseHead honkLoop className="pointer-events-auto size-14 drop-shadow-[3px_4px_0_var(--color-gj-ink)] sm:size-[72px]" />
          </div>
          <HeroDemoLazy />
        </div>
      </div>
    </section>
  );
}

