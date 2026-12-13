import { JobCard, REMOTE, TUNISIA, type FeedJob } from "./HeroSideCards";
import { StartSearchForm } from "./StartSearchForm";

/**
 * Closing band: the page ends the way it starts. A few hero job cards float, faded,
 * at the edges (1280px+), and the goose perches on the search button with a "honk! start here" bubble.
 * Cards drift with `gj-drift` (goosejobs-hero.css); still for reduced motion.
 */
const EDGE: { j: FeedJob; pos: string; rotate: number; delay: string }[] = [
  { j: TUNISIA[0], pos: "left-[3%] top-10", rotate: -5, delay: "0s" },
  { j: TUNISIA[2], pos: "left-[6%] bottom-8", rotate: 4, delay: "-3s" },
  { j: REMOTE[0], pos: "right-[3%] top-12", rotate: 5, delay: "-1.5s" },
  { j: REMOTE[3], pos: "right-[5%] bottom-6", rotate: -4, delay: "-4.5s" },
];

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-y-2 border-ink bg-goose-teal">
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
        {EDGE.map(({ j, pos, rotate, delay }) => (
          <div key={j.co} className={`absolute w-[250px] ${pos}`} style={{ rotate: `${rotate}deg` }}>
            <div className="gj-drift opacity-40 blur-[0.6px]" style={{ animationDelay: delay }}>
              <JobCard j={j} />
            </div>
          </div>
        ))}
      </div>

      <div className="gj-container relative py-20 text-center sm:py-24">
        <h2 className="gj-h2">
          Start your job search free.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-gj-ink/80 [text-wrap:balance] sm:text-[17px]">
          Tell us the job you want, upload your resume, and get ranked matches in about 90 seconds. No credit card.
        </p>

        <div className="relative mx-auto mt-16 max-w-3xl">
          {/* the goose perches on the form and honks at the button */}
          <div aria-hidden className="pointer-events-none absolute -top-[50px] right-4 z-10 sm:-top-[40px] sm:right-12">
            <span className="absolute -left-[118px] -top-3 -rotate-6 whitespace-nowrap rounded-xl rounded-br-none border-2 border-gj-ink bg-white px-2.5 py-1 font-mono text-xs font-bold text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)]">
              honk! start here
            </span>
            <img src="/goose-head.png" alt="" width={72} height={72} className="size-14 rotate-6 drop-shadow-[3px_4px_0_var(--color-gj-ink)] sm:size-[68px]" />
          </div>
          <StartSearchForm />
        </div>
      </div>
    </section>
  );
}
