import type { NextRequest } from 'next/server'

/** Returns auth headers for HF Space (or empty if no token configured) */
export function hfAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = process.env.HF_ACCESS_TOKEN
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra }
}

/** Forwards browser cookies (gj_token etc.) to the backend, plus any extra headers. */
export function proxyHeaders(request: NextRequest, extra: Record<string, string> = {}): Record<string, string> {
  const headers = hfAuthHeaders(extra)
  const cookieHeader = request.headers.get('cookie')
  if (cookieHeader) headers['cookie'] = cookieHeader
  return headers
}
