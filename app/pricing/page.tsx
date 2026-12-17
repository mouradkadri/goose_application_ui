import Link from "next/link"
import { BILLING_ENABLED, PRO_WAITLIST_MAILTO } from "@/lib/billing"
import Image from "next/image"
import { CheckCircle2, Zap, ArrowRight } from "lucide-react"

const FREE_FEATURES = [
  "AI-ranked job search (5 searches/month)",
  "10 AI document generations/month",
  "Application pipeline (kanban + list)",
  "1 digest location",
  "Cover letters & resume suggestions",
]

const PRO_FEATURES = [
  "Unlimited AI job searches",
  "Unlimited AI document generations",
  "Application pipeline (kanban + list)",
  "Up to 5 digest locations",
  "Cover letters & resume suggestions",
  "Interview prep & fit analysis",
  "Outreach message generator",
  "Priority email support",
]

export default function PricingPage() {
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

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-5 pt-16 pb-10 text-center">
        <p className="fg-label text-brand-600 mb-3">Pricing</p>
        <h1 className="text-[32px] md:text-[42px] font-extrabold tracking-tight text-ink leading-tight">
          Simple, honest pricing
        </h1>
        <p className="text-[15px] text-stone mt-4 max-w-xl mx-auto leading-relaxed">
          Start free. Upgrade when you need more power.
          No hidden fees, no seat licences — just your job search.
        </p>
      </section>

      {/* Tier cards */}
      <section className="max-w-3xl mx-auto px-5 pb-20">
        <div className="grid md:grid-cols-2 gap-5">

          {/* Free */}
          <div className="border border-line rounded-md bg-card p-6 flex flex-col">
            <div className="mb-5">
              <p className="text-[12px] font-bold uppercase tracking-wider text-stone mb-1">Free</p>
              <div className="flex items-baseline gap-1">
                <span className="text-[36px] font-extrabold tracking-tight text-ink">$0</span>
                <span className="text-[14px] text-stone">/month</span>
              </div>
              <p className="text-[13px] text-stone mt-2 leading-relaxed">
                Everything you need to get started — no card required.
              </p>
            </div>

            <ul className="space-y-2.5 flex-1 mb-6">
              {FREE_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2.5 text-[13px] text-ink-soft">
                  <CheckCircle2 className="h-4 w-4 text-stone/60 shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <Link
              href="/register"
              className="flex items-center justify-center gap-2 h-10 px-4 rounded-md border border-line bg-paper-2 text-[13px] font-semibold text-ink hover:bg-paper-2/80 transition-colors"
            >
              Create free account <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Pro */}
          <div className="border border-brand-200 rounded-md bg-brand-50/30 p-6 flex flex-col relative">
            <div className="absolute top-4 right-4">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-100 border border-brand-200 text-brand-700">
                Most popular
              </span>
            </div>

            <div className="mb-5">
              <p className="text-[12px] font-bold uppercase tracking-wider text-brand-600 mb-1">Pro</p>
              <div className="flex items-baseline gap-1">
                <span className="text-[36px] font-extrabold tracking-tight text-ink">$9</span>
                <span className="text-[14px] text-stone">/month</span>
              </div>
              <p className="text-[13px] text-stone mt-2 leading-relaxed">
                Unlimited everything. Best for active job seekers.
              </p>
            </div>

            <ul className="space-y-2.5 flex-1 mb-6">
              {PRO_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2.5 text-[13px] text-ink-soft">
                  <CheckCircle2 className="h-4 w-4 text-brand-500 shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>

            <a
              href={BILLING_ENABLED ? "/register?plan=pro" : PRO_WAITLIST_MAILTO}
              className="flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-brand-600 hover:bg-brand-700 text-[13px] font-semibold text-white transition-colors"
            >
              <Zap className="h-3.5 w-3.5" />
              {BILLING_ENABLED ? "Start Pro" : "Join Pro waitlist"}
            </a>
          </div>

        </div>

        {/* FAQ strip */}
        <div className="mt-12 border-t border-line pt-10 grid sm:grid-cols-2 gap-6">
          {[
            {
              q: "Do I need a credit card to sign up?",
              a: "No. The free tier requires no payment information.",
            },
            {
              q: "When will Pro launch?",
              a: "We're in private beta. Join the waitlist and you'll be first to know.",
            },
            {
              q: "What counts as a generation?",
              a: "One AI document output — a cover letter, fit analysis, or resume suggestion — counts as one generation.",
            },
            {
              q: "Can I cancel anytime?",
              a: "Yes. Pro subscriptions are month-to-month with no long-term commitment.",
            },
          ].map(({ q, a }) => (
            <div key={q}>
              <p className="text-[13px] font-semibold text-ink">{q}</p>
              <p className="text-[13px] text-stone mt-1 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line">
        <div className="max-w-5xl mx-auto px-5 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image src="/goose_job_logo.png" alt="" width={20} height={20} className="object-contain opacity-60" />
            <span className="text-[12px] text-stone">GooseJobs</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/" className="text-[12px] text-stone hover:text-ink transition-colors">Home</Link>
            <Link href="/login" className="text-[12px] text-stone hover:text-ink transition-colors">Sign in</Link>
            <Link href="/tos" className="text-[12px] text-stone hover:text-ink transition-colors">Terms</Link>
            <Link href="/privacy" className="text-[12px] text-stone hover:text-ink transition-colors">Privacy</Link>
          </div>
          <p className="text-[11px] text-stone/50">Built with Next.js · FastAPI · FAISS</p>
        </div>
      </footer>

    </div>
  )
}
