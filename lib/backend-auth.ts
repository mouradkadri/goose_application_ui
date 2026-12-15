import type { NextRequest } from 'next/server'

/**
 * Headers for every call from this Next.js server to the FastAPI backend.
 *
 * The backend rejects requests without `x-gj-backend-key` (BACKEND_SHARED_SECRET,
 * same value on both sides), so only this server can reach it. Server-only: never
 * import this from a client component.
 */
export function hfAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const secret = process.env.BACKEND_SHARED_SECRET
  return secret ? { ...extra, 'x-gj-backend-key': secret } : { ...extra }
}

/** The visitor's IP as seen by our hosting platform (Vercel sets these headers). */
export function clientIp(request: NextRequest): string | null {
  const real = request.headers.get('x-real-ip')?.trim()
  if (real) return real
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || null
}

/**
 * Backend headers for a browser request: the shared secret, the visitor's IP
 * (so rate limits apply per visitor, not to this server), and the browser's
 * cookies (gj_token etc.), plus any extra headers.
 */
export function proxyHeaders(request: NextRequest, extra: Record<string, string> = {}): Record<string, string> {
  const headers = hfAuthHeaders(extra)
  const ip = clientIp(request)
  if (ip) headers['x-gj-client-ip'] = ip
  const cookieHeader = request.headers.get('cookie')
  if (cookieHeader) headers['cookie'] = cookieHeader
  return headers
}
