"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import Image from "next/image"

function ResetForm() {
  const router = useRouter()
  const params = useSearchParams()
  const token = params.get("token") ?? ""

  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const mismatch = confirm && password !== confirm
  const weak = password && password.length < 8

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!token || password !== confirm || password.length < 8) return
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/auth-backend/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: password }),
      })
      const data = await res.json() as { ok?: boolean; detail?: string }
      if (res.ok && data.ok) {
        setDone(true)
        setTimeout(() => router.replace("/login"), 2500)
      } else {
        setError(data.detail || "Invalid or expired reset link.")
      }
    } catch {
      setError("Network error — please try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputCls = [
    "w-full px-4 py-3 rounded-lg text-[14px] fg-data",
    "bg-[#0e0c09] border text-leather-ink placeholder:text-leather-ink-faint",
    "outline-none transition-colors focus:ring-0 border-leather-line focus:border-brand-400",
  ].join(" ")

  if (!token) {
    return (
      <div className="text-center space-y-3">
        <p className="text-[14px] text-leather-ink-soft">Missing reset token.</p>
        <Link href="/forgot-password" className="text-[13px] text-brand-400/80 hover:text-brand-400">
          Request a new link →
        </Link>
      </div>
    )
  }

  if (done) {
    return (
      <div className="text-center space-y-2">
        <p className="text-[14px] text-leather-ink-soft leading-relaxed">
          Password updated. Redirecting you to sign in…
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3">
      <div className="space-y-1.5">
        <label className="fg-label block text-leather-ink-soft/80">New password</label>
        <input
          type="password"
          value={password}
          onChange={e => { setPassword(e.target.value); setError("") }}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          className={inputCls}
          disabled={loading}
          autoFocus
        />
        {weak && <p className="text-[11px] text-clay/80 mt-1">Must be at least 8 characters.</p>}
      </div>
      <div className="space-y-1.5">
        <label className="fg-label block text-leather-ink-soft/80">Confirm password</label>
        <input
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Re-enter new password"
          autoComplete="new-password"
          className={inputCls}
          disabled={loading}
        />
        {mismatch && <p className="text-[11px] text-clay/80 mt-1">Passwords don&apos;t match.</p>}
      </div>

      {error && <p className="text-[12px] text-clay/90">{error}</p>}

      <button
        type="submit"
        disabled={!password || password !== confirm || password.length < 8 || loading}
        className={[
          "w-full py-3 rounded-lg text-[14px] font-semibold transition-all mt-1",
          "bg-amber text-[#13100a] hover:bg-brand-300",
          "disabled:opacity-40 disabled:cursor-not-allowed",
        ].join(" ")}
      >
        {loading ? "Saving…" : "Set new password"}
      </button>
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: "#1e1912" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 glow-idle"
        style={{ background: "radial-gradient(70% 55% at 50% 16%, rgba(232,147,58,0.22), transparent 72%)" }}
      />

      <div className="relative w-full max-w-[360px] flex flex-col items-center">
        <Image src="/goose_job_logo.png" alt="" width={56} height={56} className="object-contain drop-shadow-lg" />

        <p className="fg-label mt-6 text-brand-400/90">Account recovery</p>
        <h1 className="font-display text-[26px] font-extrabold text-leather-ink mt-2 tracking-tight">
          Set new password
        </h1>

        <div className="w-full h-px bg-leather-line my-6 opacity-40" />

        <Suspense fallback={null}>
          <ResetForm />
        </Suspense>
      </div>
    </div>
  )
}
