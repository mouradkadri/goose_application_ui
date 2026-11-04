"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    try {
      await fetch("/api/auth-backend/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      })
    } finally {
      setLoading(false)
      setSubmitted(true)
    }
  }

  const inputCls = [
    "w-full px-4 py-3 rounded-lg text-[14px] fg-data",
    "bg-[#0e0c09] border text-leather-ink placeholder:text-leather-ink-faint",
    "outline-none transition-colors focus:ring-0 border-leather-line focus:border-brand-400",
  ].join(" ")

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
          Forgot password?
        </h1>

        <div className="w-full h-px bg-leather-line my-6 opacity-40" />

        {submitted ? (
          <div className="w-full text-center space-y-3">
            <p className="text-[14px] text-leather-ink-soft leading-relaxed">
              If that email is registered, a reset link is on its way.
              Check your inbox (and spam folder).
            </p>
            <Link
              href="/login"
              className="mt-4 inline-block text-[13px] text-brand-400/80 hover:text-brand-400 transition-colors"
            >
              ← Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="w-full space-y-3">
            <p className="text-[13px] text-leather-ink-soft/70 leading-relaxed">
              Enter your account email and we&apos;ll send you a reset link.
            </p>
            <div className="space-y-1.5">
              <label className="fg-label block text-leather-ink-soft/80">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className={inputCls}
                disabled={loading}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={!email.trim() || loading}
              className={[
                "w-full py-3 rounded-lg text-[14px] font-semibold transition-all mt-1",
                "bg-amber text-[#13100a] hover:bg-brand-300",
                "disabled:opacity-40 disabled:cursor-not-allowed",
              ].join(" ")}
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
            <Link
              href="/login"
              className="block text-center text-[12px] text-leather-ink-faint hover:text-leather-ink-soft/60 transition-colors mt-2"
            >
              Back to sign in
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
