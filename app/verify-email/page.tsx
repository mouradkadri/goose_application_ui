"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { CheckCircle2, Loader2, MailX } from "lucide-react"
import { AuthShell, FormError, FormSuccess, secondaryBtn, textLink } from "@/components/auth/AuthShell"

/**
 * Where the link in the "Verify your GooseJobs email" message lands (/verify-email?token=…).
 * The token works once, so the request is sent once even though React runs effects twice in dev.
 */
function Verify() {
  const token = useSearchParams().get("token") ?? ""
  const [state, setState] = useState<"checking" | "done" | "failed">(token ? "checking" : "failed")
  const [reason, setReason] = useState(token ? "" : "This link is missing its code. Open the link from the email again.")
  const sent = useRef(false)

  useEffect(() => {
    if (!token || sent.current) return
    sent.current = true
    fetch(`/api/auth-backend/verify-email?token=${encodeURIComponent(token)}`)
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; detail?: string }
        if (res.ok && data.ok) setState("done")
        else {
          setReason(res.status === 400 ? "This link has expired or was already used." : data.detail || "We couldn't confirm your email.")
          setState("failed")
        }
      })
      .catch(() => {
        setReason("Can't reach GooseJobs. Check your connection and reload this page.")
        setState("failed")
      })
  }, [token])

  if (state === "checking") {
    return (
      <div className="flex items-center gap-3 text-[15px]" role="status">
        <Loader2 className="size-5 animate-spin" aria-hidden />
        Confirming your email…
      </div>
    )
  }

  if (state === "done") {
    return (
      <div>
        <Badge><CheckCircle2 className="size-6 text-pine-mid" aria-hidden /></Badge>
        <h1 className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.015em]">Email confirmed</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-gj-ink/70">Thanks. Your morning matches will go to this address.</p>
        <Link
          href="/workspace"
          className="mt-7 flex h-11 w-full items-center justify-center rounded-md bg-gj-ink text-[15px] font-semibold text-white transition-colors hover:bg-[#3a3329] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#a2bab3] focus-visible:ring-offset-2"
        >
          Open GooseJobs
        </Link>
      </div>
    )
  }

  return <Failed reason={reason} />
}

function Failed({ reason }: { reason: string }) {
  const [resend, setResend] = useState<"idle" | "sending" | "sent" | "signin" | "failed">("idle")
  const sendAgain = async () => {
    setResend("sending")
    try {
      const res = await fetch("/api/auth-backend/resend-verification", { method: "POST", credentials: "include" })
      setResend(res.ok ? "sent" : res.status === 401 ? "signin" : "failed")
    } catch {
      setResend("failed")
    }
  }
  return (
    <div>
      <Badge><MailX className="size-6 text-clay" aria-hidden /></Badge>
      <h1 className="mt-5 text-[28px] font-semibold leading-tight tracking-[-0.015em]">That link didn&apos;t work</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-gj-ink/70">{reason} Ask for a new one below.</p>
      <button type="button" onClick={sendAgain} disabled={resend === "sending"} className={`${secondaryBtn} mt-7`}>
        {resend === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden />}
        {resend === "sending" ? "Sending…" : "Send a new link"}
      </button>
      <div className="mt-4" aria-live="polite">
        {resend === "sent" && <FormSuccess>Sent. Check your inbox, and the spam folder too.</FormSuccess>}
        {resend === "signin" && (
          <FormError>
            <Link href="/login?from=%2Fworkspace" className={textLink}>Sign in</Link> first, then ask for a new link from here or from Settings.
          </FormError>
        )}
        {resend === "failed" && <FormError>The email didn&apos;t send. Try again in a minute.</FormError>}
      </div>
    </div>
  )
}

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="grid size-12 place-items-center rounded-full bg-[#e4ece9]">{children}</span>
)

export default function VerifyEmailPage() {
  return (
    <AuthShell>
      <Suspense fallback={null}>
        <Verify />
      </Suspense>
    </AuthShell>
  )
}
