import Link from "next/link"
import Image from "next/image"

export const metadata = {
  title: "Privacy Policy — GooseJobs",
  description: "How GooseJobs collects, uses, and protects your data.",
}

const LAST_UPDATED = "December 2026"

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="text-[13px] text-stone mb-10">Last updated: {LAST_UPDATED}</p>

        <div className="space-y-8 text-[14px] text-ink-soft leading-relaxed">

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">1. What we collect</h2>
            <ul className="space-y-3">
              <li>
                <span className="font-semibold text-ink">Account data</span> — your email address
                and a hashed password (we never store your password in plain text).
              </li>
              <li>
                <span className="font-semibold text-ink">Résumé data</span> — the PDF or text
                you upload. Stored to power search and AI generation.
              </li>
              <li>
                <span className="font-semibold text-ink">Usage data</span> — searches run,
                documents generated, jobs saved. Used for quota enforcement and to improve ranking.
              </li>
              <li>
                <span className="font-semibold text-ink">OAuth data</span> — if you sign in via
                Google or LinkedIn, we receive your name and email from those providers. We do not
                store OAuth tokens beyond the sign-in session.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">2. How we use your data</h2>
            <ul className="list-disc list-inside space-y-1 text-[13px]">
              <li>To run searches and generate AI documents on your behalf.</li>
              <li>To send your daily digest email (if enabled).</li>
              <li>To send transactional emails: email verification, password reset.</li>
              <li>To enforce plan limits and prevent abuse.</li>
              <li>To improve search ranking using aggregated, anonymised signals.</li>
            </ul>
            <p className="mt-3 text-[13px]">
              We do not sell your data. We do not use your data for advertising.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">3. Third-party services</h2>
            <ul className="space-y-2 text-[13px]">
              <li><span className="font-semibold text-ink">Stripe</span> — payment processing. Your card details are handled by Stripe; we only store your Stripe customer ID.</li>
              <li><span className="font-semibold text-ink">Google Gemini</span> — AI generation. Your résumé excerpt and job description are sent to Gemini to produce outputs. We use Gemini under Google&apos;s paid API terms, which do not let Google use this data to train its models. We do not train any AI models on your data.</li>
              <li><span className="font-semibold text-ink">Modal</span> — cloud infrastructure hosting the backend.</li>
              <li><span className="font-semibold text-ink">Vercel</span> — cloud infrastructure hosting the frontend.</li>
              <li><span className="font-semibold text-ink">Sentry</span> — error tracking. Stack traces may include partial request data; no résumé content is sent.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">4. Data retention</h2>
            <p>
              Your data is retained while your account is active. You may delete your account at
              any time from account settings. Deletion cascades to all associated résumés, saved
              jobs, and usage records within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">5. Your rights</h2>
            <p>
              You have the right to access, correct, or delete your personal data. To exercise
              these rights, email us at{' '}
              <a href="mailto:hello@goosejobs.app" className="text-brand-600 hover:text-brand-700 underline underline-offset-2">
                hello@goosejobs.app
              </a>.
              We will respond within 30 days.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">6. Cookies</h2>
            <p>
              We use two httpOnly cookies: <code className="text-[12px] bg-paper-2 px-1 py-0.5 rounded">gj_token</code> (short-lived
              JWT access token) and <code className="text-[12px] bg-paper-2 px-1 py-0.5 rounded">gj_refresh</code> (rotating
              refresh token). No advertising or analytics cookies are set.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">7. Security</h2>
            <p>
              Passwords are hashed with bcrypt. All connections are encrypted in transit (TLS).
              Data at rest is stored on managed infrastructure with provider-level encryption.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">8. Changes</h2>
            <p>
              We may update this policy. Material changes will be notified by email at least
              7 days before they take effect.
            </p>
          </section>

          <section>
            <h2 className="text-[16px] font-bold text-ink mb-2">9. Contact</h2>
            <p>
              Privacy questions:{' '}
              <a href="mailto:hello@goosejobs.app" className="text-brand-600 hover:text-brand-700 underline underline-offset-2">
                hello@goosejobs.app
              </a>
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
            <Link href="/tos" className="text-[12px] text-stone hover:text-ink transition-colors">Terms</Link>
          </div>
          <p className="text-[11px] text-stone/50">&copy; {new Date().getFullYear()} GooseJobs</p>
        </div>
      </footer>

    </div>
  )
}
