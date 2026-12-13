import { Banknote, FileQuestion, Handshake, Scale } from "lucide-react";

/**
 * "What the match score means": a score anatomy (4-step pipeline feeding one ring) and a
 * short list of what the score can't promise.
 * Facts come from the backend, keep them in sync:
 * - bi-encoder + cross-encoder on resume text vs full job text (job_finder/services/relevance_scorer.py)
 * - Gemini fit check blended in for the top LLM_RERANK_TOP_N = 25 (generation.rerank_jobs_by_fit)
 * - seniority / discipline / big-company multipliers (job_finder/ranking_rules.py, main_flow_api.py)
 * - salary is not used; jobs without a description go to the bottom (-9999)
 * - the UI shows round(relevance_score * 100) (lib/copilot-store.ts)
 * The example (88, Kite Analytics) is fictional, same job as the before/after section.
 */
const STEPS = [
  { title: "Resume vs. job post", text: "Your whole resume, against the full post: title, duties and requirements." },
  { title: "Our ranking models", text: "Trained to judge resume fit, they score every listing in your search." },
  { title: "Gemini check, top 25", text: "A second read of field, skills and level, so keyword-only matches drop." },
  { title: "Level and size adjustment", text: "Down for roles above your level, another field, or very large companies." },
];

const OUT = [
  { icon: Handshake, lead: "No interview promise.", text: "It measures fit on paper, not the other applicants." },
  { icon: Banknote, lead: "No salary check.", text: "Most posts don't list pay." },
  { icon: FileQuestion, lead: "Vague posts score less reliably.", text: "Jobs with no description go last." },
  { icon: Scale, lead: "Not a grade.", text: "Compare within one search: a 70 can be your best option." },
];

const SCORE = 88;

function BigRing() {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-[176px] place-items-center">
      <svg viewBox="0 0 176 176" className="absolute inset-0 -rotate-90">
        <circle cx="88" cy="88" r={r} fill="none" stroke="var(--color-goose-teal-soft)" strokeWidth="14" />
        <circle
          className="gj-ring-draw"
          cx="88"
          cy="88"
          r={r}
          fill="none"
          stroke="#16a34a"
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={`${(SCORE / 100) * c} ${c}`}
          style={{ ["--gj-ring-len" as string]: `${(SCORE / 100) * c}` }}
        />
      </svg>
      <div className="text-center">
        <div className="font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-gj-ink">{SCORE}</div>
        <div className="mt-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-gj-muted">match</div>
      </div>
    </div>
  );
}

export function ScoreSection() {
  return (
    // the page's one dark band: night navy (the digest animation's sky), between the cream sections
    <section id="score" className="border-y-2 border-gj-ink bg-night">
      <div className="gj-container py-24 sm:py-28">
      <div className="max-w-2xl">
        <h2 className="gj-h2 text-gj-cream!">
          What the match score means
        </h2>
        <p className="mt-5 text-[17px] leading-relaxed text-gj-cream/80">Every job gets a score from 0 to 100, and your list is sorted by it. Four steps build it.</p>
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* score anatomy */}
        <div className="rounded-2xl border-2 border-gj-ink bg-white p-6 shadow-[6px_7px_0_var(--color-goose-teal)] sm:p-8">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <ol className="relative">
              {/* the pipe that joins the steps */}
              <span aria-hidden className="absolute bottom-6 left-[17px] top-6 w-0.5 bg-gj-ink/15" />
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0">
                  <span className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 border-gj-ink bg-goose-teal font-display text-[15px] font-bold text-gj-ink">
                    {i + 1}
                  </span>
                  <span className="pt-1">
                    <span className="block text-[15.5px] font-bold text-gj-ink">{s.title}</span>
                    <span className="mt-0.5 block text-[14px] leading-snug text-gj-ink/70">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="flex flex-col items-center gap-3 md:border-l-2 md:border-dashed md:border-gj-ink/15 md:pl-8">
              {/* arrow from the pipeline into the ring */}
              <svg aria-hidden width="56" height="20" viewBox="0 0 56 20" className="hidden text-gj-ink/40 md:block">
                <path d="M2 10h46M40 3l8 7-8 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <BigRing />
              <p className="text-center text-[13px] leading-snug text-gj-muted">
                Junior AI Engineer
                <br />
                Kite Analytics, Tunis
              </p>
            </div>
          </div>
        </div>

        {/* limits */}
        <div className="rounded-2xl border-2 border-white/15 bg-white/[0.04] p-6 sm:p-8">
          <h3 className="gj-h3 text-gj-cream">What it can&apos;t promise</h3>
          <ul className="mt-5 space-y-4">
            {OUT.map(({ icon: Icon, lead, text }) => (
              <li key={lead} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-white/20 bg-white/[0.06] text-goose-teal">
                  <Icon className="size-[18px]" strokeWidth={2} aria-hidden />
                </span>
                <span className="text-[14px] leading-snug text-gj-cream/75">
                  <span className="block font-semibold text-gj-cream">{lead}</span>
                  {text}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      </div>
    </section>
  );
}
