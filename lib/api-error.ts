import { NextResponse } from "next/server"

/**
 * Backend errors arrive as JSON like {"detail": "…"} (FastAPI). The API routes used to wrap that
 * whole text in {error: "<json>"}, so people saw raw JSON. These helpers pass on just the message.
 */

/** the human message inside a backend error body, if there is one */
function messageIn(text: string): string | null {
  try {
    const data = JSON.parse(text) as { detail?: unknown; error?: unknown }
    const m = data.detail ?? data.error
    if (typeof m === "string" && m.trim()) return m.trim()
    // FastAPI validation errors: [{msg: "..."}]
    if (Array.isArray(m) && typeof m[0]?.msg === "string") return m[0].msg
  } catch {
    /* not JSON */
  }
  return null
}

/** API route side: answer with {error: "<message>"} and the backend's status */
export function upstreamError(text: string, status: number) {
  return NextResponse.json({ error: messageIn(text) ?? "Something went wrong on our side." }, { status })
}

/** browser side: a sentence to show for a failed response */
export async function readError(res: Response): Promise<string> {
  const known = messageIn(await res.text().catch(() => ""))
  if (res.status === 429) return known ?? "You've hit today's limit. It resets at midnight UTC."
  if (res.status === 401) return "Your session ended. Sign in again to continue."
  if (res.status === 503) return known ?? "This feature is switched off right now. Try again later."
  if (res.status >= 500) return "Something went wrong on our side. Try again in a minute."
  return known ?? "That didn't work. Try again."
}
