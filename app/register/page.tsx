"use client"

import { useState, useRef, useEffect, Suspense, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Loader2, MailCheck } from "lucide-react"
import { AuthShell, AuthHeading, OAuthButtons, OrDivider, Field, FormError, FormSuccess, SubmitButton, textLink, looksLikeEmail, secondaryBtn } from "@/components/auth/AuthShell"
import { safePath } from "@/lib/safe-path"
import { BILLING_ENABLED } from "@/lib/billing"

type Errors = { email?: string; password?: string; confirm?: string }

function RegisterForm() {
  const router = useRouter()
  const params = useSearchParams()
  // Landing page search form sends ?role=&where=; carry them into onboarding.
  const role = params.get('role')?.slice(0, 80)
  const where = params.get('where')?.slice(0, 60)
  const prefill = new URLSearchParams()
  if (role) prefill.set('role', role)
  if (where) prefill.set('where', where)
  const from = safePath(params.get('from'), prefill.size ? `/onboarding?${prefill}` : '/onboarding')
  // "Start Pro" on the pricing page sends ?plan=pro: go to checkout right after sign-up
  const wantsPro = BILLING_ENABLED && params.get('plan') === 'pro'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<ReactNode>(null)
  const [loading, setLoading] = useState(false)
  const [created, setCreated] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)

  useEffect(() => { emailRef.current?.focus() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found: Errors = {}
    if (!email.trim()) found.email = 'Enter your email.'
    else if (!looksLikeEmail(email.trim())) found.email = 'Enter an email like name@example.com.'
    if (password.length < 8) found.password = password ? 'Use at least 8 characters.' : 'Choose a password.'
    if (!found.password && confirm !== password) found.confirm = "Passwords don't match."
    setErrors(found)
    setFormError(null)
    if (found.email) { emailRef.current?.focus(); return }
    if (found.password) { passwordRef.current?.focus(); return }
    if (found.confirm) { confirmRef.current?.focus(); return }

    setLoading(true)
    try {
      const res = await fetch('/api/auth-backend/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: 'include',
      })
      const data = await res.json().catch(() => ({})) as { ok?: boolean; detail?: string; error?: string }
      if (res.ok && data.ok) {
        setCreated(true)
        return
      }
      if (res.status === 429) setFormError('Too many attempts. Wait a minute, then try again.')
      else setFormError(data.detail || data.error || "Couldn't create your account. Try again in a moment.")
    } catch {
      setFormError("Can't reach GooseJobs. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  if (created) return <CheckInbox email={email.trim()} next={from} wantsPro={wantsPro} />

  return (
    <>
    <AuthHeading title="Create your account" sub="Free to start. No credit card." />
    <OAuthButtons verb="Sign up" />
    <OrDivider>or with email</OrDivider>
    <form onSubmit={handleSubmit} className="space-y-5 short:space-y-3.5" noValidate>
      <Field
        label="Email"
        inputRef={emailRef}
        type="email"
        value={email}
        onChange={e => { setEmail(e.target.value); setErrors(x => ({ ...x, email: undefined })) }}
        placeholder="you@example.com"
        autoComplete="email"
        disabled={loading}
        error={errors.email}
      />
      <Field
        label="Password"
        inputRef={passwordRef}
        hint="At least 8 characters."
        type="password"
        value={password}
        onChange={e => { setPassword(e.target.value); setErrors(x => ({ ...x, password: undefined })) }}
        autoComplete="new-password"
        disabled={loading}
        error={errors.password}
      />
      <Field
        label="Confirm password"
        inputRef={confirmRef}
        type="password"
        value={confirm}
        onChange={e => { setConfirm(e.target.value); setErrors(x => ({ ...x, confirm: undefined })) }}
        autoComplete="new-password"
        disabled={loading}
        error={errors.confirm}
      />
      {formError && <FormError>{formError}</FormError>}
      <SubmitButton loading={loading} loadingText="Creating your account…">Create account</SubmitButton>
      <p className="text-[13px] leading-relaxed text-gj-ink/60">
        By creating an account you agree to the{' '}
        <Link href="/tos" className={textLink}>terms of service</Link>
        {' '}and{' '}
        <Link href="/privacy" className={textLink}>privacy policy</Link>.
      </p>
    </form>
    <p className="mt-7 text-[14.5px] text-gj-ink/65 short:mt-5">
      Already have an account? <Link href="/login" className={textLink}>Sign in</Link>
    </p>
    </>
  )
}

/** After sign-up: the account exists and a verification link is on its way. */
function CheckInbox({ email, next, wantsPro }: { email: string; next: string; wantsPro: boolean }) {
  const router = useRouter()
  const [going, setGoing] = useState(false)
  const [resend, setResend] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])

  const goOn = async () => {
    setGoing(true)
    if (wantsPro) {
      try {
        const res = await fetch('/api/billing/checkout-session', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            success_url: `${window.location.origin}/billing/success`,
            cancel_url: `${window.location.origin}/billing/cancel`,
          }),
        })
        const data = await res.json().catch(() => ({})) as { checkout_url?: string }
        if (res.ok && data.checkout_url) { window.location.href = data.checkout_url; return }
      } catch { /* checkout unavailable: carry on to the app, Pro can be bought from Settings */ }
    }
    router.replace(next)
  }

  const sendAgain = async () => {
    setResend('sending')
    try {
      const res = await fetch('/api/auth-backend/resend-verification', { method: 'POST', credentials: 'include' })
      setResend(res.ok ? 'sent' : 'failed')
    } catch {
      setResend('failed')
    }
  }

  return (
    <div>
      <span className="grid size-12 place-items-center rounded-full bg-[#e4ece9]">
        <MailCheck className="size-6" aria-hidden />
      </span>
      <h1 ref={heading} tabIndex={-1} className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.015em] outline-none">
        Check your inbox
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-gj-ink/70">
        Your account is ready. We sent a link to <span className="font-medium text-gj-ink">{email}</span> to confirm
        it&apos;s your address. You can carry on now and click it later.
      </p>
      <div className="mt-7 space-y-3">
        <SubmitButtonLike onClick={goOn} loading={going} loadingText={wantsPro ? 'Opening checkout…' : 'Opening GooseJobs…'}>
          {wantsPro ? 'Continue to Pro checkout' : 'Continue'}
        </SubmitButtonLike>
        <button type="button" onClick={sendAgain} disabled={resend === 'sending'} className={secondaryBtn}>
          {resend === 'sending' && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {resend === 'sending' ? 'Sending…' : 'Send the email again'}
        </button>
      </div>
      <div className="mt-4" aria-live="polite">
        {resend === 'sent' && <FormSuccess>Sent. It can take a minute; check your spam folder too.</FormSuccess>}
        {resend === 'failed' && <FormError>The email didn&apos;t send. Try again in a minute.</FormError>}
      </div>
    </div>
  )
}

/** the main button's look, for a plain click action instead of a form submit */
function SubmitButtonLike({ onClick, loading, loadingText, children }: { onClick: () => void; loading: boolean; loadingText: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2 disabled:cursor-wait disabled:bg-[#3a3329]"
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {loading ? loadingText : children}
    </button>
  )
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <Suspense fallback={<div className="h-[560px]" />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  )
}
