"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"

export default function BillingSuccessPage() {
  const router = useRouter()
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(n => {
        if (n <= 1) {
          clearInterval(interval)
          router.replace('/workspace')
          return 0
        }
        return n - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [router])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: '#1e1912' }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 glow-idle"
        style={{ background: "radial-gradient(70% 55% at 50% 16%, rgba(76,175,80,0.18), transparent 72%)" }}
      />

      <div className="relative w-full max-w-[380px] flex flex-col items-center text-center">
        <Image src="/goose_job_logo.png" alt="" width={56} height={56} className="object-contain drop-shadow-lg" />

        <div className="mt-6 h-14 w-14 rounded-full bg-pine-mid/20 border border-pine-mid/40 flex items-center justify-center">
          <CheckCircle2 className="h-7 w-7 text-pine-mid" />
        </div>

        <h1 className="font-display text-[26px] font-extrabold text-leather-ink mt-5 tracking-tight">
          You&apos;re on Pro!
        </h1>
        <p className="text-[14px] text-leather-ink-soft/80 mt-3 leading-relaxed max-w-[280px]">
          Unlimited job searches and up to 30 AI documents a day.
        </p>

        <div className="w-full h-px bg-leather-line my-6 opacity-30" />

        <p className="text-[13px] text-leather-ink-soft/60">
          Redirecting to workspace in {countdown}s…
        </p>
        <Link
          href="/workspace"
          className="mt-3 text-[13px] text-brand-400/80 hover:text-brand-400 transition-colors"
        >
          Go now →
        </Link>
      </div>
    </div>
  )
}
