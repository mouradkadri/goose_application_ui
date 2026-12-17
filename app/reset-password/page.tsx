"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { AuthShell, AuthHeading, Field, FormError, SubmitButton, textLink } from "@/components/auth/AuthShell"

type Errors = { password?: string; confirm?: string }

function ResetForm() {
  const router = useRouter()
  const token = useSearchParams().get("token") ?? ""

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<React.ReactNode>(null)
  const [loading, setLoading] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)

  useEffect(() => { passwordRef.current?.focus() }, [])

  if (!token) {
    return (
      <FormError>
        This link is missing its code. <Link href="/forgot-password" className={textLink}>Ask for a new link</Link>.
      </FormError>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const found: Errors = {}
    if (password.length < 8) found.password = password ? "Use at least 8 characters." : "Choose a new password."
    else if (confirm !== password) found.confirm = "Passwords don't match."
    setErrors(found)
    setFormError(null)
    if (found.password) { passwordRef.current?.focus(); return }
    if (found.confirm) { confirmRef.current?.focus(); return }

    setLoading(true)
    try {
      const res = await fetch("/api/auth-backend/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      })
      const data = await res.json().catch(() => ({})) as { ok?: boolean; detail?: string }
      if (res.ok && data.ok) {
        router.replace("/login?reset=1")
        return
      }
      if (res.status === 400) {
        setFormError(<>This link has expired or was already used. <Link href="/forgot-password" className={textLink}>Ask for a new link</Link>.</>)
      } else {
        setFormError(data.detail || "Your password wasn't changed. Try again in a moment.")
      }
    } catch {
      setFormError("Can't reach GooseJobs. Check your connection and try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 short:space-y-3.5" noValidate>
      <Field
        label="New password"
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
        label="Confirm new password"
        inputRef={confirmRef}
        type="password"
        value={confirm}
        onChange={e => { setConfirm(e.target.value); setErrors(x => ({ ...x, confirm: undefined })) }}
        autoComplete="new-password"
        disabled={loading}
        error={errors.confirm}
      />
      {formError && <FormError>{formError}</FormError>}
      <SubmitButton loading={loading} loadingText="Saving…">Save new password</SubmitButton>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <AuthHeading title="Choose a new password" sub="You'll use it the next time you sign in." />
      <Suspense fallback={<div className="h-[260px]" />}>
        <ResetForm />
      </Suspense>
      <p className="mt-7 text-[14.5px] text-gj-ink/65 short:mt-5">
        <Link href="/login" className={textLink}>Back to sign in</Link>
      </p>
    </AuthShell>
  )
}
