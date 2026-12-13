import { EditDemoLazy } from "./EditDemoLazy";

/**
 * "Your resume, rewritten for each job": an animation of the goose rewriting one bullet
 * (app/remotion/goosejobs/EditDemo.tsx). The rewrite only reuses facts from the (fictional)
 * resume, matching the generator's rule: "Do NOT invent skills or experiences the candidate
 * does not have" (job_finder/services/generation.py). Wide layout on desktop, tall on phones.
 */
const LABEL =
  "Animation: the GooseJobs goose crosses out a resume bullet and rewrites it for a Junior AI Engineer job. Python, RAG, FAISS and Docker move from the job's requirements into the bullet, FAISS and Docker are traced back to the resume's Projects section, REST APIs is left out because the resume doesn't mention it, and the match goes from 62 to 88. Then a cover letter starts.";

export function BeforeAfterSection() {
  return (
    <section id="tailor" className="border-y-2 border-ink bg-paper-2/60">
      <div className="gj-container py-24 sm:py-28">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr] lg:items-end lg:gap-16">
          <h2 className="gj-h2">
            Your resume, rewritten for each job.
          </h2>
          <p className="text-[17px] leading-relaxed text-gj-muted sm:text-[19px]">
            Pick a job and GooseJobs rewrites your resume bullets and drafts a cover letter for it. It only uses what is already in your
            resume. It never invents skills or experience.
          </p>
        </div>

        <div role="img" aria-label={LABEL} className="sticker mt-12 overflow-hidden rounded-xl bg-[#fbf9f4]">
          <div className="hidden md:block">
            <EditDemoLazy layout="wide" />
          </div>
          <div className="md:hidden">
            <EditDemoLazy layout="tall" />
          </div>
        </div>
      </div>
    </section>
  );
}
