import Link from "next/link";
import { UploadDemoLazy } from "./UploadDemoLazy";

/**
 * The daily digest (backend: job_finder/services/daily_digest.py, Modal cron 00:00 UTC = 1am Tunisia).
 * Each enabled user gets one email a day with new ranked matches and an Excel file of them.
 * The animation (app/remotion/goosejobs/NightShiftDemo.tsx) uses the same fictional companies as the hero demo.
 */
/** Hand-drawn check on a small ink-outlined sticker, tilted a little differently each time. */
const TILT = ["-rotate-6", "rotate-3", "-rotate-2", "rotate-6"];
function StickerCheck({ i }: { i: number }) {
  return (
    <span
      aria-hidden
      className={`grid size-8 shrink-0 place-items-center rounded-[10px] border-2 border-gj-ink bg-goose-teal shadow-[2px_3px_0_var(--color-gj-ink)] ${TILT[i % TILT.length]}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-gj-ink)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4.2 12.6c1.7 1.3 3.2 2.9 4.5 4.9C11.4 11.7 15 7.4 20.2 4.6" />
      </svg>
    </span>
  );
}

const POINTS = [
  "Waiting in your inbox when you wake up",
  "One location on Free, up to five on Pro",
  "Never uses your monthly searches",
  "Turn it off any time in your settings",
];

export function DigestSection() {
  return (
    <section id="digest" className="gj-container py-24 sm:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="gj-h2">
            New matches in your inbox every morning.
          </h2>
          <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-gj-muted sm:text-[19px]">
            Choose the places you care about, like Tunis, Sousse or remote. Every night GooseJobs searches them again, ranks the new roles
            against your resume, and emails you the best ones with a spreadsheet you can sort and keep.
          </p>
          <ul className="mt-8 space-y-4">
            {POINTS.map((p, i) => (
              <li key={p} className="flex items-center gap-4 text-[16px] font-medium text-gj-ink sm:text-[17px]">
                <StickerCheck i={i} />
                {p}
              </li>
            ))}
          </ul>
          <Link
            href="/register"
            className="group mt-10 inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-gj-ink bg-gj-accent px-8 text-[17px] font-bold text-white shadow-[4px_5px_0_var(--color-gj-ink)] transition hover:-translate-y-0.5 hover:bg-gj-accent-ink hover:shadow-[5px_7px_0_var(--color-gj-ink)] active:translate-y-0.5 active:shadow-[1px_2px_0_var(--color-gj-ink)] max-sm:w-full"
          >
            Get my daily matches
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="transition group-hover:translate-x-0.5" aria-hidden>
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>

        {/* the goose's night shift: jobs scored overnight, email at 7:30 */}
        <div
          role="img"
          aria-label="Animation: at night the GooseJobs goose scores new jobs one by one, keeps three strong matches and tosses one that is too senior and one outside your field. At 7:30 AM they arrive as an email with scores 92, 90 and 88."
          className="sticker relative aspect-[5/4] overflow-hidden rounded-xl bg-[#222a3b]"
        >
          <UploadDemoLazy />
        </div>
      </div>
    </section>
  );
}
