"use client"

import Link from "next/link"
import { Suspense, useEffect, useRef, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Logo, secondaryBtn } from "@/components/auth/AuthShell"
import { GooseWorking } from "@/components/auth/GooseWorking"
import { safePath } from "@/lib/safe-path"

/** after this long the backend is probably waking up (Modal cold start): say so */
const SLOW_MS = 7000

type Status = "working" | "slow" | "failed" | "expired"

/**
 * Google sends people here with a one-time code (?ott=). We trade it for the session cookies, then
 * go on to the workspace (or onboarding, for a new account).
 */
function Callback() {
  const router = useRouter()
  const params = useSearchParams()
  const [status, setStatus] = useState<Status>("working")
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) return
    sent.current = true
    const ott = params.get("ott")
    const dest = safePath(params.get("dest"), "/workspace")
    if (!ott) {
      setStatus("expired")
      return
    }
    const slow = setTimeout(() => setStatus((s) => (s === "working" ? "slow" : s)), SLOW_MS)
    fetch(`/api/auth-backend/oauth/exchange?ott=${encodeURIComponent(ott)}`, { credentials: "include" })
      .then(async (r) => {
        const data = (await r.json().catch(() => ({}))) as { ok?: boolean }
        if (r.ok && data.ok) router.replace(dest)
        else setStatus(r.status >= 500 ? "failed" : "expired")
      })
      .catch(() => setStatus("failed"))
      .finally(() => clearTimeout(slow))
    return () => clearTimeout(slow)
  }, [params, router])

  const busy = status === "working" || status === "slow"
  return (
    <Screen>
      <GooseWorking src={busy ? "/goose/faq-search.webp" : "/goose/goose-lost.webp"} working={busy} />
      <div role="status" aria-live="polite" className="mt-9">
        <h1 className="text-[26px] font-semibold tracking-tight">{busy ? "Signing you in" : COPY[status].title}</h1>
        <p className="mx-auto mt-2 max-w-[22rem] text-[15px] leading-relaxed text-gj-ink/65">
          {status === "working" && "Checking your Google account with GooseJobs."}
          {status === "slow" && "Still going. GooseJobs is starting up, which can take up to a minute after a quiet spell."}
          {!busy && COPY[status].body}
        </p>
      </div>
      {!busy && (
        <div className="mt-8 flex w-full max-w-[20rem] flex-col gap-3">
          <a
            href="/api/oauth/google"
            className="flex h-11 w-full items-center justify-center rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2"
          >
            Try Google again
          </a>
          <Link href="/login" className={secondaryBtn}>
            Sign in with email instead
          </Link>
        </div>
      )}
    </Screen>
  )
}

const COPY = {
  expired: {
    title: "That sign-in link has expired",
    body: "Each Google sign-in can only be used once, and only for a few minutes. Start again and it will go through.",
  },
  failed: {
    title: "We couldn't finish signing you in",
    body: "GooseJobs didn't answer in time. Check your connection and try again in a moment.",
  },
} as const

function Screen({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-white text-gj-ink">
      <header className="flex h-20 items-center px-5 sm:px-10">
        <Logo />
      </header>
      <main className="flex flex-1 flex-col items-center px-5 pb-[12svh] pt-[8svh] text-center">{children}</main>
    </div>
  )
}

export default function AuthCallback() {
  return (
    <Suspense
      fallback={
        <Screen>
          <GooseWorking src="/goose/faq-search.webp" working />
        </Screen>
      }
    >
      <Callback />
    </Suspense>
  )
}
