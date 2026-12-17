import { NextRequest, NextResponse } from 'next/server'
import { proxyHeaders } from '@/lib/backend-auth'

// Proxy OAuth initiation to the backend and forward the 302 redirect.
// Frontend buttons link to /api/oauth/google or /api/oauth/linkedin.
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params
  const backend = process.env.BACKEND_URL
  // Any failure here goes back to the sign-in page with a message, never to a JSON error page.
  const failed = () => NextResponse.redirect(new URL('/login?error=oauth_unavailable', request.url))
  if (!backend) return failed()

  let upstream: Response
  try {
    upstream = await fetch(`${backend}/auth/${provider}`, { redirect: 'manual', headers: proxyHeaders(request) })
  } catch {
    return failed()
  }

  const location = upstream.headers.get('location')
  if (!location || upstream.status < 300 || upstream.status >= 400) {
    return failed()
  }

  const res = NextResponse.redirect(location, { status: upstream.status })

  // Forward the oauth_state cookie set by the backend
  const setCookies = upstream.headers.getSetCookie?.() ?? []
  for (const cookie of setCookies) {
    res.headers.append('Set-Cookie', cookie)
  }

  return res
}
