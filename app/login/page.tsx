"use client"

import { useState, useRef, useEffect, Suspense, type ReactNode } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { AuthShell, AuthHeading, OAuthButtons, OrDivider, Field, FormError, FormSuccess, SubmitButton, textLink, looksLikeEmail } from "@/components/auth/AuthShell"
import { safePath } from "@/lib/safe-path"

/** ?error= codes the backend's Google/LinkedIn callback (and /auth/callback) send back here */
const OAUTH_ERRORS: Record<string, string> = {
  access_denied: "Sign-in was cancelled. Try again, or use your email below.",
  invalid_state: "That sign-in took too long and expired. Try again.",
  provider_error: "Google didn't confirm the sign-in. Try again, or use your email below.",
  oauth_failed: "That sign-in didn't go through. Try again, or use your email below.",
  no_email: "That account didn't share an email address, which GooseJobs needs. Use another account or your email below.",
  oauth_unavailable: "That sign-in option isn't available right now. Use your email below.",
}

type Errors = { email?: string; password?: string }

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const from = safePath(params.get('from'), '/workspace')
  const oauthError = params.get('error')
  const justReset = params.get('reset') === '1'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<ReactNode>(
    oauthError ? OAUTH_ERRORS[oauthError] ?? OAUTH_ERRORS.oauth_failed : null,
  )
  const [loading, setLoading] = useState(false)
  // after a failed attempt, put the cursor back in the (emptied) password box once it is enabled again
  const [refocus, setRefocus] = useState(0)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  useEffect(() => { emailRef.current?.focus() }, [])
  useEffect(() => { if (refocus) passwordRef.current?.focus() }, [refocus])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found: Errors = {}
    if (!email.trim()) found.email = 'Enter your email.'
    else if (!looksLikeEmail(email.trim())) found.email = 'Enter an email like name@example.com.'
    if (!password) found.password = 'Enter your password.'
    setErrors(found)
    setFormError(null)
    if (found.email) { emailRef.current?.focus(); return }
    if (found.password) { passwordRef.current?.focus(); return }

    setLoading(true)
    try {
      const res = await fetch('/api/auth-backend/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
        credentials: 'include',
      })
      const data = await res.json().catch(() => ({})) as { ok?: boolean; detail?: string; error?: string }
      if (res.ok && data.ok) {
        router.replace(from)
        return
      }
      if (res.status === 401) {
        setFormError(<>That email and password don&apos;t match. Try again or <Link href="/forgot-password" className={textLink}>reset your password</Link>.</>)
      } else if (res.status === 429) {
        setFormError('Too many sign-in attempts. Wait a minute, then try again.')
      } else {
        setFormError(data.detail || data.error || 'Sign-in failed. Try again in a moment.')
      }
      setPassword('')
      setRefocus(n => n + 1)
    } catch {
      setFormError("Can't reach GooseJobs. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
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
        aside={<Link href="/forgot-password" className={`${textLink} text-[13.5px]`}>Forgot password?</Link>}
        type="password"
        value={password}
        onChange={e => { setPassword(e.target.value); setErrors(x => ({ ...x, password: undefined })) }}
        autoComplete="current-password"
        disabled={loading}
        error={errors.password}
      />
      {justReset && !formError && <FormSuccess>Password changed. Sign in with your new password.</FormSuccess>}
      {formError && <FormError>{formError}</FormError>}
      <SubmitButton loading={loading} loadingText="Signing in…">Sign in</SubmitButton>
    </form>
  )
}

export default function LoginPage() {
  return (
    <AuthShell>
      <AuthHeading title="Welcome back" sub="See this morning's matches." />
      <OAuthButtons verb="Continue" />
      <OrDivider>or with email</OrDivider>
      <Suspense fallback={<div className="h-[230px]" />}>
        <LoginForm />
      </Suspense>
      <p className="mt-7 text-[14.5px] short:mt-5 text-gj-ink/65">
        New to GooseJobs? <Link href="/register" className={textLink}>Create an account</Link>
      </p>
    </AuthShell>
  )
}
