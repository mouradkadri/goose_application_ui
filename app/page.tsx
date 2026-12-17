import Link from "next/link"
import { BILLING_ENABLED, PRO_WAITLIST_MAILTO } from "@/lib/billing"
import { GooseHead } from "@/components/goosejobs/GooseHead";
import { AnnouncementBar } from "@/components/goosejobs/AnnouncementBar"
import { BeforeAfterSection } from "@/components/goosejobs/BeforeAfterSection"
import { DigestSection } from "@/components/goosejobs/DigestSection"
import { fraunces } from "@/components/goosejobs/fraunces"
import { Hero } from "@/components/goosejobs/Hero"
import { SiteNav } from "@/components/goosejobs/SiteNav"
import { ProvidersLogoMarquee } from "@/components/goosejobs/ProvidersLogoMarquee"
import { ScoreSection } from "@/components/goosejobs/ScoreSection"
import { AfterMatchSection } from "@/components/goosejobs/AfterMatchSection"
import { SectionEdge } from "@/components/landing/section-edge"
import { FinalCta } from "@/components/goosejobs/FinalCta"
import { FaqSection } from "@/components/goosejobs/FaqSection"
import { PhoneExtras } from "@/components/goosejobs/PhoneExtras"

// ── Page ──────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className={`${fraunces.variable} landing min-h-screen overflow-x-clip bg-paper`}>

      <AnnouncementBar />

      <SiteNav />

      <Hero />

      {/* Job boards */}
      <ProvidersLogoMarquee />

      <DigestSection />

      <BeforeAfterSection />

      <ScoreSection />

      <AfterMatchSection />

      {/* Pricing: two plans; only Pro carries the offset shadow */}
      <section id="pricing" className="gj-container gj-section">
        <h2 className="gj-h2 max-w-3xl">
          Free to start. $9 a month when you need more.
        </h2>

        <div data-fit="pricing" className="mx-auto mt-12 grid max-w-[54rem] items-stretch gap-6 md:grid-cols-2 lg:mt-14">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-gj-ink/10 bg-white p-7 short:p-6">
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-stone">Free</p>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[64px] font-bold leading-none short:text-[56px] tracking-[-0.04em] text-ink">$0</span>
              <span className="text-[15px] text-stone">/month</span>
            </div>
            <ul className="mt-6 space-y-2.5 text-[15px] leading-snug text-ink-soft short:mt-5">
              <li>5 job searches a month</li>
              <li>10 AI documents a month, up to 3 a day: cover letters, tailored resumes, fit analyses, interview prep</li>
              <li>Application pipeline (kanban + list)</li>
              <li>Daily digest for 1 location</li>
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href="/register"
                className="group flex h-12 max-sm:h-14 max-sm:text-[16px] items-center justify-center gap-2 rounded-xl sticker-btn bg-paper-2 px-4 text-[15px] font-bold text-ink"
              >
                Create free account
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
          </div>

          {/* Pro */}
          <div className="sticker flex flex-col rounded-2xl bg-brand-50 p-7 short:p-6">
            <p className="text-[13px] font-bold uppercase tracking-[0.1em] text-brand-600">Pro</p>
            <div className="mt-3 flex items-baseline gap-1.5">
              <span className="font-display text-[64px] font-bold leading-none short:text-[56px] tracking-[-0.04em] text-ink">$9</span>
              <span className="text-[15px] text-stone">/month</span>
            </div>
            <p className="mt-6 text-[15px] font-semibold text-ink short:mt-5">Everything in Free, plus:</p>
            <ul className="mt-2.5 space-y-2.5 text-[15px] leading-snug text-ink-soft">
              <li>Unlimited job searches</li>
              <li>Up to 30 AI documents a day</li>
              <li>Daily digest for up to 5 locations</li>
            </ul>
            <div className="mt-auto pt-8">
              <Link
                href={BILLING_ENABLED ? "/register?plan=pro" : PRO_WAITLIST_MAILTO}
                className="group flex h-12 max-sm:h-14 max-sm:text-[16px] items-center justify-center gap-2 rounded-xl sticker-btn bg-brand-600 px-4 text-[15px] font-bold text-white hover:bg-brand-700"
              >
                {BILLING_ENABLED ? "Start Pro" : "Join the Pro waitlist"}
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FaqSection />

      {/* wave seam into the sage final CTA */}
      <div className="bg-tone">
        <SectionEdge color="var(--color-goose-teal)" />
      </div>
      {/* Final CTA */}
      <FinalCta />

      {/* phones only: sticky "Start free" bar + pausing CSS loops off screen (renders nothing on desktop) */}
      <PhoneExtras />

      {/* Footer */}
      <footer>
        <div className="gj-container py-10">
          <div className="grid sm:grid-cols-3 gap-8 mb-8 max-sm:grid-cols-2 max-sm:gap-x-6 max-sm:gap-y-5">
            <div className="max-sm:col-span-2">
              <div className="flex items-center gap-2 mb-3">
                <GooseHead size={24} />
                <span className="text-[14px] font-bold text-ink">GooseJobs</span>
              </div>
              <p className="text-[12px] text-stone leading-relaxed max-sm:text-[14px]">
                AI-powered job search and application workspace.
                Built to help you find roles that actually fit.
              </p>
              <p className="text-[12px] text-stone mt-3 max-sm:mt-1 max-sm:text-[14px]">
                <a href="mailto:hello@goosejobs.app" className="hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center">
                  hello@goosejobs.app
                </a>
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone mb-3 max-sm:mb-1 max-sm:text-[12px]">Product</p>
              <div className="space-y-2 max-sm:space-y-0">
                <div><a href="#how-it-works" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Product tour</a></div>
                <div><Link href="/pricing" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Pricing</Link></div>
                <div><a href="#faq" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">FAQ</a></div>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone mb-3 max-sm:mb-1 max-sm:text-[12px]">Account</p>
              <div className="space-y-2 max-sm:space-y-0">
                <div><Link href="/register" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Create account</Link></div>
                <div><Link href="/login" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Sign in</Link></div>
                <div><Link href="/tos" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Terms of service</Link></div>
                <div><Link href="/privacy" className="text-[13px] text-stone hover:text-ink transition-colors max-sm:inline-flex max-sm:min-h-11 max-sm:items-center max-sm:text-[15px]">Privacy policy</Link></div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-stone leading-relaxed mb-4 max-sm:text-[12.5px]">
            GooseJobs is independent and not affiliated with or endorsed by the job boards it searches.
            Names and logos are trademarks of their respective owners.
          </p>

          <div className="border-t border-line pt-6">
            <p className="text-[12px] text-stone max-sm:text-[13px]">&copy; {new Date().getFullYear()} GooseJobs. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}
