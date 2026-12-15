import { SectionEdge } from "@/components/landing/section-edge";

/**
 * "What the match score means": the navy section (wave seam on top) and one annotated example,
 * the 88 job card, straddling the section's bottom edge.
 * Facts come from the backend, keep them in sync:
 * - bi-encoder + cross-encoder on resume text vs full job text (job_finder/services/relevance_scorer.py)
 * - Gemini fit check blended in for the top LLM_RERANK_TOP_N = 25 (generation.rerank_jobs_by_fit)
 * - seniority / discipline / big-company multipliers (job_finder/ranking_rules.py, main_flow_api.py)
 * - salary is not used; jobs without a description go to the bottom (-9999)
 * - the UI shows round(relevance_score * 100) (lib/copilot-store.ts)
 * The example (88, Kite Analytics, Junior AI Engineer) is fictional, the same job as the
 * resume-rewrite demo; the skill rows reuse the fit analysis mock (Python match, Docker partial,
 * Kubernetes gap).
 */
const SCORE = 88;

const ROWS = [
  { need: "Python", status: "Match", tone: "#15803d", v: 100, note: "In your experience and in your projects. Counts for you." },
  { need: "Docker", status: "Partial", tone: "#a16207", v: 55, note: "Only a demo in one project. Counts for a little." },
  { need: "Kubernetes", status: "Gap", tone: "#b91c1c", v: 12, note: "The post asks for it and your resume doesn't mention it. Counts against you." },
  { need: "Level: junior", status: "Your level", tone: "#15803d", v: 100, note: "Not above your level, so the score isn't lowered." },
] as const;

function Ring() {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[88px] shrink-0 place-items-center" role="img" aria-label={`Match score ${SCORE} out of 100`}>
      <svg viewBox="0 0 88 88" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--color-goose-teal-soft)" strokeWidth="8" />
        <circle cx="44" cy="44" r={r} fill="none" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${(SCORE / 100) * c} ${c}`} />
      </svg>
      <span className="font-display text-[32px] font-bold leading-none tracking-[-0.03em] text-gj-ink">{SCORE}</span>
    </div>
  );
}

export function ScoreSection() {
  return (
    <>
      {/* wave seam: the tone of the section above, then navy */}
      <div className="bg-tone">
        <SectionEdge color="var(--color-night)" />
      </div>

      <section id="score" className="bg-night pb-28 md:pb-40">
        <div className="gj-container grid gap-10 pt-[var(--section-y)] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-20">
          <div>
            <h2 className="gj-h2 max-w-xl text-gj-cream!">What the match score means</h2>
            <p className="mt-6 max-w-[36rem] text-[17px] leading-relaxed text-gj-cream/85">
              Every job gets a score from 0 to 100, and your list is sorted by it. GooseJobs reads your whole resume against the full job
              post with ranking models trained to judge fit. For your top 25 results, Gemini reads both again to check field, skills and
              level, so keyword-only matches drop. Roles above your level, in another field or at very large companies move down.
            </p>
          </div>
          <div className="lg:pt-3">
            <h3 className="text-[17px] font-semibold text-gj-cream">What it can&apos;t promise</h3>
            <p className="mt-3 max-w-[30rem] text-[16px] leading-relaxed text-gj-cream/80">
              It measures fit on paper, not the other applicants, so it can&apos;t promise an interview. It doesn&apos;t check salary, since
              most posts don&apos;t list pay. Vague posts score less reliably, and jobs with no description go last. And it isn&apos;t a grade:
              compare within one search, where a 70 can be your best option.
            </p>
          </div>
        </div>
      </section>

      {/* the annotated example, straddling the navy section's bottom edge */}
      <div className="gj-container relative z-10 -mt-20 md:-mt-32">
        <figure className="rounded-2xl border border-gj-ink/10 bg-white p-5 sm:p-8">
          <div className="flex items-start justify-between gap-4 border-b border-gj-ink/10 pb-5">
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.1em] text-gj-muted">An example</p>
              <p className="mt-1.5 font-display text-[24px] font-bold leading-tight text-gj-ink sm:text-[28px]">Junior AI Engineer</p>
              <p className="mt-1 text-[15px] text-gj-ink/70">Kite Analytics, Tunis</p>
            </div>
            <Ring />
          </div>

          <ul className="mt-2">
            {ROWS.map((r) => (
              <li
                key={r.need}
                className="grid items-center gap-x-0 gap-y-1.5 border-b border-gj-ink/[0.07] py-4 last:border-b-0 md:grid-cols-[minmax(0,15rem)_4.5rem_minmax(0,1fr)]"
              >
                {/* the part of the job card */}
                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px] font-semibold text-gj-ink">{r.need}</span>
                    <span className="text-[13px] font-semibold" style={{ color: r.tone }}>
                      {r.status}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-gj-ink/[0.07]">
                    <div className="h-full rounded-full" style={{ width: `${r.v}%`, background: r.tone }} />
                  </div>
                </div>
                {/* thin leader line to the callout (desktop) */}
                <span aria-hidden className="hidden items-center px-3 md:flex">
                  <span className="size-1.5 shrink-0 rounded-full bg-gj-ink/40" />
                  <span className="h-px flex-1 bg-gj-ink/25" />
                </span>
                {/* the callout */}
                <p className="text-[15px] leading-snug text-gj-ink/75">{r.note}</p>
              </li>
            ))}
          </ul>

          <figcaption className="mt-4 text-[14px] leading-relaxed text-gj-muted">
            Open any match for its full fit analysis: where you match, where you fall short, and what to say about the gaps.
          </figcaption>
        </figure>
      </div>
    </>
  );
}
