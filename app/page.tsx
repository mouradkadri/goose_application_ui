import Link from "next/link"
import Image from "next/image"
import { CheckCircle2 } from "lucide-react"
import { AnnouncementBar } from "@/components/goosejobs/AnnouncementBar"
import { BOARD_COUNT, BOARD_NAMES_SENTENCE } from "@/components/goosejobs/boards"
import { BeforeAfterSection } from "@/components/goosejobs/BeforeAfterSection"
import { DigestSection } from "@/components/goosejobs/DigestSection"
import { fraunces } from "@/components/goosejobs/fraunces"
import { Hero } from "@/components/goosejobs/Hero"
import { SiteNav } from "@/components/goosejobs/SiteNav"
import { ProvidersLogoMarquee } from "@/components/goosejobs/ProvidersLogoMarquee"
import { ScoreSection } from "@/components/goosejobs/ScoreSection"
import { AfterMatchSection } from "@/components/goosejobs/AfterMatchSection"
import { GooseTrail } from "@/components/goosejobs/GooseTrail"
import { FinalCta } from "@/components/goosejobs/FinalCta"

// ── FAQ ───────────────────────────────────────────────────────────────────────

const FAQ = [
  {
    q: "What job boards do you search?",
    a: `${BOARD_COUNT} job boards, including ${BOARD_NAMES_SENTENCE}, plus company career pages. Which ones run depends on the location you search.`,
  },
  {
    q: "Does it work for jobs in Tunisia?",
    a: "Yes. Choose Tunisia or a Tunisian city as a location and GooseJobs searches it alongside remote boards, so one search covers local and remote roles.",
  },
  {
    q: "What is the daily digest?",
    a: "Once a day, at the hour you choose, GooseJobs searches your saved locations for new roles, ranks them against your resume, and emails you the best ones with a spreadsheet attached. Free includes one location, Pro up to five.",
  },
  {
    q: "How is this different from searching job boards myself?",
    a: "Job boards show you everything. GooseJobs scores every result against your resume so you see the best-fitting roles first — and then drafts the application documents for the roles you pick.",
  },
  {
    q: "Who sees my resume, and is it used to train AI?",
    a: "Only you. We never share it with employers or sell it; it only leaves GooseJobs when you send an application yourself. To write your cover letters and tailored resumes, the text is processed by Google's Gemini AI under terms that don't let Google train on it, and we don't train any AI on it either. You can delete your resume and your whole account yourself, any time, in Settings.",
  },
  {
    q: "How long does setup take?",
    a: "Upload one PDF. The first search runs in around 90 seconds. No forms, no profile to fill out.",
  },
  {
    q: "Does GooseJobs submit applications for me?",
    a: "No. It finds the matches, scores them, and drafts the documents. You review everything and apply yourself — which keeps you in control of what goes out under your name.",
  },
  {
    q: "Can I cancel the Pro plan anytime?",
    a: "Yes. Pro is billed monthly with no minimum commitment. If you cancel, you keep Pro until the end of the month you paid for.",
  },
]

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className={`${fraunces.variable} landing min-h-screen bg-paper`}>

      <AnnouncementBar />

      <SiteNav />

      <Hero />

      {/* Job boards */}
      <ProvidersLogoMarquee />

      <GooseTrail>
      <DigestSection />

      <BeforeAfterSection />

      <ScoreSection />

      <AfterMatchSection />

      {/* Pricing */}
      <section id="pricing" className="gj-container py-24">
        <div className="max-w-2xl">
          <h2 className="gj-h2">
            Free to start. $9 a month when you need more.
          </h2>
        </div>

        <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Free */}
          <div className="sticker flex flex-col rounded-2xl bg-card p-7">
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-stone">Free</p>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-ink">$0</span>
              <span className="text-[15px] text-stone">/month</span>
            </div>
            <ul className="mt-6 space-y-2.5">
              {[
                "5 job searches a month",
                "10 AI documents a month: cover letters, tailored resumes, fit analyses, interview prep",
                "Application pipeline (kanban + list)",
                "Daily digest for 1 location",
              ].map(f => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] leading-snug text-ink-soft">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-stone" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href="/register"
                className="flex h-12 items-center justify-center rounded-xl sticker-btn bg-paper-2 px-4 text-[15px] font-bold text-ink"
              >
                Create free account
              </Link>
              <p className="mt-2.5 text-center text-[12.5px] text-stone">No credit card needed</p>
            </div>
          </div>

          {/* Pro */}
          <div className="sticker relative flex flex-col rounded-2xl bg-brand-50 p-7">
            <span className="absolute -top-3.5 right-6 rotate-3 rounded-md border-2 border-ink bg-goose-teal px-2.5 py-0.5 text-[12px] font-bold text-ink shadow-[2px_3px_0_var(--ink)]">
              Recommended
            </span>
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand-600">Pro</p>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[64px] font-bold leading-none tracking-[-0.04em] text-ink">$9</span>
              <span className="text-[15px] text-stone">/month</span>
            </div>
            <p className="mt-6 text-[14px] font-semibold text-ink">Everything in Free, plus:</p>
            <ul className="mt-2.5 space-y-2.5">
              {[
                "Unlimited job searches",
                "Unlimited AI documents",
                "Daily digest for up to 5 locations",
              ].map(f => (
                <li key={f} className="flex items-start gap-2.5 text-[14px] leading-snug text-ink-soft">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href="/register?plan=pro"
                className="flex h-12 items-center justify-center rounded-xl sticker-btn bg-brand-600 px-4 text-[15px] font-bold text-white hover:bg-brand-700"
              >
                Start Pro
              </Link>
              <p className="mt-2.5 text-center text-[12.5px] text-stone">Cancel any time</p>
            </div>
          </div>

          {/* how the limits work: fills the third column with facts, not filler */}
          <div className="flex flex-col justify-center gap-6 rounded-2xl border-2 border-dashed border-gj-ink/20 p-7 md:col-span-2 lg:col-span-1">
            {[
              ["What counts as a search", "One run of GooseJobs for a role and a location."],
              ["The digest is extra", "Your daily digest runs on its own and never uses your searches."],
              ["Cancel any time", "Pro is monthly. If you cancel, you keep it until the end of the month you paid for."],
            ].map(([t, d]) => (
              <div key={t}>
                <h3 className="gj-h3 text-gj-ink">{t}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-gj-ink/70">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ: heading column + answers column on the shared grid */}
      <section id="faq" className="border-t border-line bg-paper-2/50">
        <div className="gj-container grid gap-10 py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="gj-h2">
              Common questions
            </h2>
            <p className="mt-5 text-[15px] leading-relaxed text-gj-ink/75">
              More questions?{" "}
              <a href="mailto:hello@goosejobs.app" className="font-medium text-gj-ink underline decoration-gj-ink/30 underline-offset-4 hover:decoration-gj-ink">
                Email us
              </a>
              . We reply within 24 hours.
            </p>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(({ q, a }) => (
              <div key={q} className="py-6">
                <p className="text-[16px] font-semibold text-ink">{q}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-gj-ink/70">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      </GooseTrail>

      {/* Final CTA */}
      <FinalCta />

      {/* Footer */}
      <footer>
        <div className="gj-container py-10">
          <div className="grid sm:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Image src="/goose-head.png" alt="" width={24} height={24} />
                <span className="text-[14px] font-bold text-ink">GooseJobs</span>
              </div>
              <p className="text-[12px] text-stone leading-relaxed">
                AI-powered job search and application workspace.
                Built to help you find roles that actually fit.
              </p>
              <p className="text-[12px] text-stone mt-3">
                <a href="mailto:hello@goosejobs.app" className="hover:text-ink transition-colors">
                  hello@goosejobs.app
                </a>
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone mb-3">Product</p>
              <div className="space-y-2">
                <div><a href="#how-it-works" className="text-[13px] text-stone hover:text-ink transition-colors">Product tour</a></div>
                <div><Link href="/pricing" className="text-[13px] text-stone hover:text-ink transition-colors">Pricing</Link></div>
                <div><a href="#faq" className="text-[13px] text-stone hover:text-ink transition-colors">FAQ</a></div>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone mb-3">Account</p>
              <div className="space-y-2">
                <div><Link href="/register" className="text-[13px] text-stone hover:text-ink transition-colors">Create account</Link></div>
                <div><Link href="/login" className="text-[13px] text-stone hover:text-ink transition-colors">Sign in</Link></div>
                <div><Link href="/tos" className="text-[13px] text-stone hover:text-ink transition-colors">Terms of service</Link></div>
                <div><Link href="/privacy" className="text-[13px] text-stone hover:text-ink transition-colors">Privacy policy</Link></div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-stone leading-relaxed mb-4">
            GooseJobs is independent and not affiliated with or endorsed by the job boards it searches.
            Names and logos are trademarks of their respective owners.
          </p>

          <div className="border-t border-line pt-6">
            <p className="text-[12px] text-stone">&copy; {new Date().getFullYear()} GooseJobs. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}
