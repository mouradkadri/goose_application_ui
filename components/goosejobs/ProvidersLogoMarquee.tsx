import { BOARDS, type Board, BOARD_COUNT } from "./boards";

/**
 * "The goose searches…" strip: a big BOARD_COUNT on the left, then a slow logo marquee.
 * Every logo is one ink colour at one height, with no tiles or borders (boards without a
 * logo get an ink wordmark of the same weight). Both edges of the track fade into the sage
 * with mask-image. A sticker label with the goose (who honks now and then) sits on the top border.
 * Pauses on hover/focus; static for reduced-motion users.
 *
 * Needs from goosejobs-hero.css: --animate-gj-marquee + @keyframes gj-marquee,
 * --animate-gj-honk + @keyframes gj-honk.
 */

/** each copy must be wider than the widest screen, so short lists repeat */
const MIN_ITEMS_PER_COPY = 14;

/** the goose's head, cropped from the animated logo GIF (plain <img>, no Remotion needed) */
function GooseHead({ size = 40 }: { size?: number }) {
  const k = size / 48; // head ≈ 48px wide in the 169×177 GIF, centred at (94, 55)
  return (
    <span className="relative block shrink-0 overflow-hidden rounded-full border-2 border-gj-ink bg-gj-cream" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/goosejobs/goose-logo.gif"
        alt=""
        width={169 * k}
        height={177 * k}
        className="absolute max-w-none"
        style={{ left: -(94 - 24) * k, top: -(55 - 24) * k, width: 169 * k, height: 177 * k }}
      />
    </span>
  );
}

export function ProvidersLogoMarquee({
  boards = BOARDS,
  label = "The goose searches",
  honk = "honk!",
  secondsPerItem = 3.2,
}: {
  boards?: Board[];
  label?: string;
  /** little speech bubble from the goose; set "" to turn off */
  honk?: string;
  secondsPerItem?: number;
}) {
  const reps = Math.max(1, Math.ceil(MIN_ITEMS_PER_COPY / boards.length));
  const copy: { b: Board; rep: number }[] = [];
  for (let r = 0; r < reps; r++) boards.forEach((b) => copy.push({ b, rep: r }));
  const duration = `${copy.length * secondsPerItem}s`;

  const renderBoard = (b: Board, hidden: boolean) => {
    const logo = b.showLogo ? b.logo : undefined;
    return (
      <a
        href={b.href}
        target="_blank"
        rel="noopener"
        title={b.name}
        tabIndex={hidden ? -1 : undefined}
        className="flex h-12 items-center opacity-75 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gj-ink"
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo.src}
            alt={b.name}
            width={logo.width}
            height={logo.height}
            loading="lazy"
            draggable={false}
            className={`w-auto select-none ${logo.shape === "stacked" ? "h-10 sm:h-11" : "h-7 sm:h-8"}`}
          />
        ) : (
          <span className="whitespace-nowrap font-sans text-[19px] font-bold leading-none tracking-[-0.03em] text-gj-ink sm:text-[22px]">{b.name}</span>
        )}
      </a>
    );
  };

  return (
    <section aria-label="Job boards GooseJobs searches" className="relative border-y-2 border-gj-ink bg-gj-teal pb-9 pt-12 sm:pb-11 sm:pt-14">
      {/* sticker label sitting on the top border */}
      <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
        <div className="relative flex -rotate-2 items-center gap-3 rounded-full border-2 border-gj-ink bg-gj-cream py-1.5 pl-1.5 pr-5 shadow-[3px_4px_0_var(--color-gj-ink)]">
          <GooseHead size={40} />
          <span className="whitespace-nowrap font-display text-lg font-bold text-gj-ink sm:text-xl">{label}</span>
          {honk && (
            <span
              aria-hidden
              className="pointer-events-none absolute -top-7 left-6 origin-bottom-left animate-gj-honk rounded-xl rounded-bl-none border-2 border-gj-ink bg-white px-2 py-0.5 font-mono text-xs font-bold text-gj-ink shadow-[2px_2px_0_var(--color-gj-ink)] motion-reduce:hidden"
            >
              {honk}
            </span>
          )}
        </div>
      </div>

      <div className="gj-container flex flex-col items-center gap-5 md:flex-row md:gap-10">
        {/* the one number */}
        <a href="#faq" className="group flex shrink-0 items-center gap-3 md:border-r-2 md:border-gj-ink/15 md:pr-10">
          <span className="font-display text-[56px] font-bold leading-none tracking-[-0.04em] text-gj-ink sm:text-[64px]">{BOARD_COUNT}</span>
          <span className="text-[14px] font-semibold leading-snug text-gj-ink/75 group-hover:text-gj-ink">
            job boards,
            <br />
            searched every run
          </span>
        </a>

        {/* the track: both edges fade into the sage */}
        <div className="group relative min-w-0 flex-1 self-stretch overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          <div
            className="flex w-max animate-gj-marquee items-center group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center"
            style={{ animationDuration: duration }}
          >
            {[0, 1].map((c) => (
              <ul
                key={c}
                aria-hidden={c === 1 || undefined}
                className={`flex shrink-0 items-center ${c === 1 ? "motion-reduce:hidden" : "motion-reduce:w-full motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3"}`}
              >
                {copy.map(({ b, rep }) => (
                  <li key={`${c}-${rep}-${b.id}`} className={`flex shrink-0 items-center px-6 sm:px-8 ${rep > 0 ? "motion-reduce:hidden" : ""}`}>
                    {renderBoard(b, c === 1 || rep > 0)}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
