import { TailorDemo } from "./TailorDemo";

/**
 * "Your resume, rewritten for each job": the job on the left, the resume on the right, and a toggle
 * between the user's bullet and the tailored one (TailorDemo). Real HTML instead of the earlier
 * scaled-down Remotion animation (app/remotion/goosejobs/EditDemo.tsx, now unused), so the text stays
 * sharp and readable on phones. On the sage desk so it is the clear focus of the section.
 */
export function BeforeAfterSection() {
  return (
    <section id="tailor" className="bg-tone">
      <div className="gj-container gj-section">
        <h2 className="gj-h2 text-balance text-center max-sm:text-left">Your resume, rewritten for each job.</h2>
        <p className="mx-auto mt-3 max-w-3xl text-balance text-center max-sm:text-left max-sm:[text-wrap:pretty] text-[16px] leading-relaxed text-gj-muted sm:text-[17px] short:lg:text-[16px]">
          Pick a job and GooseJobs rewrites your bullets and drafts the cover letter, using only what is already in your resume. It never
          invents skills or experience.
        </p>

        <div className="gj-tailor-fit mt-7 rounded-[24px] bg-goose-teal px-4 py-6 sm:px-6 md:px-7 md:py-7 lg:px-9 short:lg:mt-5 short:lg:py-5">
          <TailorDemo />
        </div>
      </div>
    </section>
  );
}
