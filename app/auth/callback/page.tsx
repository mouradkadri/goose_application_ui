"use client"

import { useEffect, useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { GooseLoader } from "@/components/goose-loader"

function CallbackInner() {
  const router = useRouter()
  const params = useSearchParams()
  const [status, setStatus] = useState<"loading" | "error">("loading")

  useEffect(() => {
    const ott = params.get("ott")
    const dest = params.get("dest") || "/workspace"

    if (!ott) {
      router.replace("/login?error=oauth_failed")
      return
    }

    fetch(`/api/auth-backend/oauth/exchange?ott=${ott}`, {
      method: "GET",
      credentials: "include",
    })
      .then(async (r) => {
        const data = await r.json() as { ok?: boolean }
        if (r.ok && data.ok) {
          router.replace(dest)
        } else {
          setStatus("error")
          setTimeout(() => router.replace("/login?error=oauth_failed"), 2000)
        }
      })
      .catch(() => {
        setStatus("error")
        setTimeout(() => router.replace("/login?error=oauth_failed"), 2000)
      })
  }, [params, router])

  if (status === "error") {
    return (
      <GooseLoader
        variant="cover"
        message="Something went wrong."
        sub="Redirecting you back…"
      />
    )
  }

  return <GooseLoader variant="cover" message="Signing you in…" />
}

export default function AuthCallback() {
  return (
    <Suspense fallback={<GooseLoader variant="cover" />}>
      <CallbackInner />
    </Suspense>
  )
}
