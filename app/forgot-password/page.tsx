"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { AuthShell, AuthHeading, Field, FormError, FormSuccess, SubmitButton, textLink, looksLikeEmail } from "@/components/auth/AuthShell"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [formError, setFormError] = useState("")
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  useEffect(() => { emailRef.current?.focus() }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = email.trim()
    if (!v) { setError("Enter your email."); emailRef.current?.focus(); return }
    if (!looksLikeEmail(v)) { setError("Enter an email like name@example.com."); emailRef.current?.focus(); return }
    setLoading(true)
    setFormError("")
    try {
      const res = await fetch("/api/auth-backend/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: v }),
      })
      if (res.status === 429) setFormError("Too many requests. Wait a minute, then try again.")
      else if (!res.ok) setFormError("The email didn't send. Try again in a minute.")
      else setSent(true)
    } catch {
      setFormError("Can't reach GooseJobs. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell>
      <AuthHeading title="Reset your password" sub="Enter your account email and we'll send you a link to choose a new one." />
      {sent ? (
        <FormSuccess>
          If <span className="font-medium">{email.trim()}</span> has a GooseJobs account, the link is on its way. It works
          for 2 hours. Check your spam folder if it isn&apos;t there in a minute.
        </FormSuccess>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 short:space-y-3.5" noValidate>
          <Field
            label="Email"
            inputRef={emailRef}
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError("") }}
            placeholder="you@example.com"
            autoComplete="email"
            disabled={loading}
            error={error}
          />
          {formError && <FormError>{formError}</FormError>}
          <SubmitButton loading={loading} loadingText="Sending…">Send reset link</SubmitButton>
        </form>
      )}
      <p className="mt-7 text-[14.5px] text-gj-ink/65 short:mt-5">
        Remembered it? <Link href="/login" className={textLink}>Back to sign in</Link>
      </p>
    </AuthShell>
  )
}
