"use client"

import Image from "next/image"
import Link from "next/link"

export default function BillingCancelPage() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden"
      style={{ backgroundColor: '#1e1912' }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 glow-idle"
        style={{ background: "radial-gradient(70% 55% at 50% 16%, rgba(232,147,58,0.14), transparent 72%)" }}
      />

      <div className="relative w-full max-w-[380px] flex flex-col items-center text-center">
        <Image src="/goose_job_logo.png" alt="" width={56} height={56} className="object-contain drop-shadow-lg opacity-80" />

        <h1 className="font-display text-[24px] font-extrabold text-leather-ink mt-7 tracking-tight">
          No worries.
        </h1>
        <p className="text-[14px] text-leather-ink-soft/70 mt-3 leading-relaxed max-w-[260px]">
          You&apos;re still on the Free plan. Upgrade any time when you&apos;re ready.
        </p>

        <div className="w-full h-px bg-leather-line my-6 opacity-30" />

        <div className="flex flex-col gap-2.5 w-full max-w-[240px]">
          <Link
            href="/workspace"
            className="h-9 px-4 rounded-md text-[13px] font-semibold bg-brand-600 hover:bg-brand-700 text-white flex items-center justify-center transition-colors"
          >
            Back to workspace
          </Link>
          <Link
            href="/pricing"
            className="h-9 px-4 rounded-md text-[13px] text-leather-ink-soft/70 hover:text-leather-ink-soft border border-leather-line/40 hover:border-leather-line/60 flex items-center justify-center transition-colors"
          >
            View pricing
          </Link>
        </div>
      </div>
    </div>
  )
}
