import Link from "next/link"
import Image from "next/image"

export const metadata = {
  title: "Terms of Service — GooseJobs",
  description: "GooseJobs terms of service.",
}

const LAST_UPDATED = "December 2026"

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-paper">

      {/* Nav */}
      <header className="border-b border-line bg-paper/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/goose_job_logo.png" alt="GooseJobs" width={28} height={28} className="object-contain" />
            <span className="text-[15px] font-bold tracking-tight text-ink">GooseJobs</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-[13px] text-stone hover:text-ink transition-colors font-medium">
              Sign in
            </Link>
            <Link
              href="/register"
              className="h-8 px-3.5 rounded-md text-[13px] font-semibold bg-brand-600 hover:bg-brand-700 text-white transition-colors flex items-center"
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Body */}
      <main className="max-w-2xl mx-auto px-5 py-14">
        <p className="text-[12px] font-bold uppercase tracking-wider text-stone mb-2">Legal</p>
        <h1 className="text-[32px] font-extrabold tracking-tight text-ink leading-tight mb-2">
          Terms of Service
        </h1>
        <p className="text-[13px] text-stone mb-10">Last updated: {LAST_UPDATED}</p>

        <div className="prose-goose space-y-8 text-[14px] text-ink-soft leading-relaxed">

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">1. Acceptance</h2>
            <p>
              By creating an account or using GooseJobs (the &ldquo;Service&rdquo;), you agree to these Terms.
              If you do not agree, do not use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">2. What GooseJobs does</h2>
            <p>
              GooseJobs is an AI-assisted job-search tool. It aggregates publicly available job listings,
              ranks them against your résumé, and generates documents (cover letters, résumé suggestions,
              fit analyses) using large-language models. All generated content is a starting point —
              you are responsible for reviewing it before use.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">3. Accounts</h2>
            <p>
              You must be 16 years or older to create an account. You are responsible for maintaining the
              confidentiality of your credentials and for all activity under your account.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">4. Acceptable use</h2>
            <p>You agree not to:</p>
            <ul className="list-disc list-inside mt-2 space-y-1 text-[13px]">
              <li>Use the Service for any unlawful purpose.</li>
              <li>Attempt to scrape, reverse-engineer, or abuse the API.</li>
              <li>Upload résumés or content you do not have the right to share.</li>
              <li>Circumvent plan limits or rate limits.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">5. AI-generated content</h2>
            <p>
              AI outputs may contain errors, omissions, or inaccuracies. GooseJobs does not guarantee
              the fitness of any generated document for any particular job application. You assume full
              responsibility for any content you submit to employers.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">6. Subscriptions & billing</h2>
            <p>
              Free-tier usage is provided at no charge within stated limits. Pro subscriptions are
              billed monthly via Stripe. You may cancel at any time; access continues until the end
              of the billing period. Refunds are at our discretion.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">7. Termination</h2>
            <p>
              We may suspend or terminate accounts that violate these Terms. You may delete your
              account at any time from account settings; this removes your data in accordance with
              our{' '}
              <Link href="/privacy" className="text-brand-600 hover:text-brand-700 underline underline-offset-2">
                Privacy Policy
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">8. Disclaimer of warranties</h2>
            <p>
              The Service is provided &ldquo;as is&rdquo; without warranties of any kind. We do not guarantee
              uninterrupted availability, accuracy of job listings, or employment outcomes.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">9. Limitation of liability</h2>
            <p>
              To the fullest extent permitted by law, GooseJobs is not liable for any indirect,
              incidental, or consequential damages arising from your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">10. Changes</h2>
            <p>
              We may update these Terms at any time. Continued use of the Service after changes
              constitutes acceptance. Material changes will be communicated by email.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">11. Contact</h2>
            <p>
              Questions? Email us at{' '}
              <a href="mailto:hello@goosejobs.app" className="text-brand-600 hover:text-brand-700 underline underline-offset-2">
                hello@goosejobs.app
              </a>.
            </p>
          </section>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-line mt-10">
        <div className="max-w-5xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image src="/goose_job_logo.png" alt="" width={20} height={20} className="object-contain opacity-60" />
            <span className="text-[12px] text-stone">GooseJobs</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/" className="text-[12px] text-stone hover:text-ink transition-colors">Home</Link>
            <Link href="/pricing" className="text-[12px] text-stone hover:text-ink transition-colors">Pricing</Link>
            <Link href="/privacy" className="text-[12px] text-stone hover:text-ink transition-colors">Privacy</Link>
          </div>
          <p className="text-[11px] text-stone/50">&copy; {new Date().getFullYear()} GooseJobs</p>
        </div>
      </footer>

    </div>
  )
}
