"use client"

import Link from "next/link"
import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react"
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react"
import { GooseHead } from "@/components/goosejobs/GooseHead"
import { BOARDS, BOARD_COUNT } from "@/components/goosejobs/boards"

/**
 * Sign-in / sign-up layout: a pale-teal panel (58%) with the headline, the goose badges and the
 * boards GooseJobs searches (the goose peeking over them); the form (42%) on white. Colours come from
 * the goose: teal, beak orange, ink outline. The display face (Bricolage, from app/layout) is used
 * for the panel headline only.
 * Below 1024px only
 * the logo and the form show.
 */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-root min-h-svh bg-white text-gj-ink lg:grid lg:h-svh lg:grid-cols-[58fr_42fr] lg:overflow-hidden">
      <BrandPanel />
      {/* on computers the page is exactly one screen tall; if the form ever needs more, only this side scrolls */}
      <main className="flex min-h-svh flex-col px-5 pb-10 pt-5 sm:px-10 lg:h-svh lg:min-h-0 lg:overflow-y-auto lg:px-[clamp(2rem,5vw,5rem)] lg:py-[clamp(1.25rem,5svh,3rem)]">
        <div className="flex h-14 items-center lg:hidden">
          <Logo />
        </div>
        <div className="mt-10 w-full max-w-[400px] max-lg:mx-auto lg:my-auto">{children}</div>
      </main>
    </div>
  )
}

export function Logo() {
  return (
    <Link
      href="/"
      aria-label="GooseJobs home"
      className="gj-quack inline-flex items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gj-ink"
    >
      <GooseHead className="size-12 lg:size-14" priority />
      <span className="font-display text-[22px] font-bold tracking-tight text-gj-ink lg:text-[24px]">GooseJobs</span>
    </Link>
  )
}

/** the goose at work, one badge per job (art in public/goose/) */
const GOOSE_BADGES = ["/goose/faq-search.webp", "/goose/goose-head-idle.webp", "/goose/faq-digest.webp"]

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-[#e4ece9] px-[clamp(2.5rem,6vw,6.5rem)] py-[clamp(1.25rem,4.5svh,2.5rem)] lg:flex lg:h-svh lg:flex-col">
      <div className="flex h-14 items-center">
        <Logo />
      </div>
      <div className="mt-[clamp(1.25rem,9svh,7rem)] max-w-[44rem]">
        <p className="font-display text-[clamp(2.25rem,min(4.2vw,7.5svh),4rem)] font-extrabold leading-[0.98] tracking-[-0.035em]">
          Wake up to jobs that fit your résumé.
        </p>
        <p className="mt-5 max-w-[32rem] text-[18px] leading-relaxed text-gj-ink/75 short:mt-3 short:text-[16px]">
          GooseJobs reads your résumé, searches {BOARD_COUNT} job boards every night and scores every posting
          against it. The best matches are in your inbox by morning.
        </p>
        <div className="mt-8 flex items-center gap-4 short:mt-5">
          <div className="flex shrink-0 -space-x-3">
            {GOOSE_BADGES.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" width={48} height={48} className="size-12 rounded-full border-2 border-gj-ink bg-gj-teal object-cover object-top" />
            ))}
          </div>
          <p className="text-[15px] leading-snug text-gj-ink/80">One goose does the searching, the scoring and the morning email.</p>
        </div>
      </div>

      <div className="mt-auto max-w-[34rem] pt-12 short:pt-6">
        <p className="mb-3 text-[14px] font-semibold">Searches these boards for you</p>
        <div className="relative">
          {/* the goose peeks over the tiles: the line under his hands (74px down at this width) sits on their top edge */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/goose/goose-peek.webp"
            alt=""
            width={658}
            height={430}
            className="pointer-events-none absolute -top-[74px] right-4 w-[132px] select-none short:hidden"
          />
          <ul className="grid grid-cols-4 gap-2.5">
            {BOARDS.map((b) => (
              <li key={b.id} className="grid h-[clamp(2.75rem,7svh,4rem)] place-items-center rounded-xl border-2 border-gj-ink/12 bg-white px-2">
                {b.showLogo && b.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={b.logo.src}
                    alt={b.name}
                    width={b.logo.width}
                    height={b.logo.height}
                    className={`w-auto max-w-full object-contain ${b.logo.shape === "stacked" ? "h-8" : "h-[18px]"}`}
                  />
                ) : (
                  <span className="truncate text-[12.5px] font-bold tracking-tight">{b.name}</span>
                )}
              </li>
            ))}
            <li className="grid h-[clamp(2.75rem,7svh,4rem)] place-items-center rounded-xl border-2 border-dashed border-gj-ink/30 px-2 text-center text-[13px] font-semibold leading-tight text-gj-ink/70">
              {BOARD_COUNT} boards in all
            </li>
          </ul>
        </div>
      </div>
    </aside>
  )
}

/* ── form pieces ─────────────────────────────────────────────────────────── */

export function AuthHeading({ title, sub }: { title: string; sub?: ReactNode }) {
  return (
    <div className="mb-7 short:mb-5">
      <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.015em]">{title}</h1>
      {sub && <p className="mt-1.5 text-[15px] text-gj-ink/65">{sub}</p>}
    </div>
  )
}

const oauthCls =
  "flex h-11 [@media(max-height:700px)]:h-10 items-center justify-center gap-2.5 rounded-md border border-[#c9d3cf] bg-white text-[14.5px] font-medium transition-colors hover:border-gj-ink hover:bg-[#f6f9f8] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3]"

/**
 * LinkedIn sign-in needs LINKEDIN_CLIENT_ID/SECRET on the backend. Until they are set, keep this
 * off (NEXT_PUBLIC_LINKEDIN_LOGIN=1 turns the button on) so nobody clicks into an error.
 */
const LINKEDIN_ON = process.env.NEXT_PUBLIC_LINKEDIN_LOGIN === "1"

export function OAuthButtons({ verb }: { verb: "Continue" | "Sign up" }) {
  return (
    <div className={LINKEDIN_ON ? "grid grid-cols-2 gap-3" : "grid"}>
      <a href="/api/oauth/google" className={oauthCls} aria-label={LINKEDIN_ON ? `${verb} with Google` : undefined}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
          <path d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" fill="#FBBC05" />
          <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
        </svg>
        {LINKEDIN_ON ? "Google" : `${verb} with Google`}
      </a>
      {LINKEDIN_ON && (
      <a href="/api/oauth/linkedin" className={oauthCls} aria-label={`${verb} with LinkedIn`}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <rect width="18" height="18" rx="3" fill="#0A66C2" />
          <path d="M4.5 7H6.5V13.5H4.5V7ZM5.5 6C4.95 6 4.5 5.55 4.5 5C4.5 4.45 4.95 4 5.5 4C6.05 4 6.5 4.45 6.5 5C6.5 5.55 6.05 6 5.5 6Z" fill="white" />
          <path d="M8 7H9.9V8C10.2 7.45 11 7 12 7C13.9 7 14.5 8.1 14.5 9.8V13.5H12.5V10C12.5 9.2 12.2 8.7 11.5 8.7C10.75 8.7 10 9.2 10 10.1V13.5H8V7Z" fill="white" />
        </svg>
        LinkedIn
      </a>
      )}
    </div>
  )
}

export function OrDivider({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3 text-[13px] short:my-4 text-gj-ink/55">
      <span className="h-px flex-1 bg-[#e1e7e4]" />
      {children}
      <span className="h-px flex-1 bg-[#e1e7e4]" />
    </div>
  )
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string
  /** on the label's line, right-aligned (e.g. "Forgot password?") */
  aside?: ReactNode
  hint?: string
  error?: string
  inputRef?: React.Ref<HTMLInputElement>
}

export function Field({ label, aside, hint, error, inputRef, type, ...input }: FieldProps) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const isPassword = type === "password"
  const describedBy = [error && `${id}-err`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-medium">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative">
        <input
          id={id}
          ref={inputRef}
          type={isPassword && shown ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={[
            "h-11 [@media(max-height:700px)]:h-10 w-full rounded-md border bg-white px-3.5 text-[15px] outline-none transition-[border-color,box-shadow] placeholder:text-gj-ink/40 disabled:bg-[#f6f8f7] disabled:text-gj-ink/50",
            isPassword ? "pr-11" : "",
            error
              ? "border-clay focus:shadow-[0_0_0_3px_rgba(181,70,47,0.18)]"
              : "border-[#c9d3cf] hover:border-[#9fb0aa] focus:border-gj-ink focus:shadow-[0_0_0_3px_rgba(162,186,179,0.55)]",
          ].join(" ")}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShown((s) => !s)}
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-gj-ink/50 transition-colors hover:text-gj-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3]"
          >
            {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>
      {error && (
        <p id={`${id}-err`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-clay">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-gj-ink/55">
          {hint}
        </p>
      )}
    </div>
  )
}

/** a problem with the whole form (wrong password, server down), announced to screen readers */
export function FormError({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex gap-2.5 rounded-md border border-clay/30 bg-clay-tint px-3.5 py-3 text-[14px] leading-snug text-[#8a3320]">
      <AlertCircle className="mt-px size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

/** something that worked (email sent, password changed), announced to screen readers */
export function FormSuccess({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="flex gap-2.5 rounded-md border border-pine-mid/25 bg-pine-tint px-3.5 py-3 text-[14px] leading-snug text-pine">
      <CheckCircle2 className="mt-px size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

/** a quieter action next to the main button (e.g. "Resend email") */
export const secondaryBtn =
  "flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#c9d3cf] bg-white text-[15px] font-medium transition-colors hover:border-gj-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] disabled:cursor-wait disabled:opacity-60"

export function SubmitButton({ loading, children, loadingText }: { loading: boolean; children: ReactNode; loadingText: string }) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-busy={loading || undefined}
      className="flex h-11 [@media(max-height:700px)]:h-10 w-full items-center justify-center gap-2 rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2 disabled:cursor-wait disabled:bg-[#3a3329]"
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {loading ? loadingText : children}
    </button>
  )
}

export const textLink =
  "font-medium text-gj-ink underline decoration-gj-ink/30 underline-offset-4 transition-colors hover:decoration-gj-ink focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3]"

/** "name@host.tld", loosely: the server does the real check */
export const looksLikeEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
