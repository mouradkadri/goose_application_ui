import { NextRequest, NextResponse } from 'next/server'
import { proxyHeaders } from '@/lib/backend-auth'

const backend = () => {
  const url = process.env.BACKEND_URL
  if (!url) throw new Error('BACKEND_URL not set')
  return url
}

// Proxy /api/auth-backend/[...path] → FastAPI /auth/[...path]
// Forwards auth cookies back to the browser via Set-Cookie.
async function handler(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params
  const backendPath = path.join('/')
  // keep the query string: GET /auth/verify-email?token=… needs it
  const url = `${backend()}/auth/${backendPath}${request.nextUrl.search}`

  // Secret + client IP (login rate limit is per visitor) + auth cookies (/refresh, /logout, /me)
  const headers = proxyHeaders(request, { 'Content-Type': 'application/json' })

  // DELETE /auth/me also removes data saved under this browser's anonymous session
  const sessionId = request.headers.get('x-session-id')
  if (sessionId) headers['x-session-id'] = sessionId

  let body: string | undefined
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    body = await request.text()
  }

  let upstream: Response
  try {
    upstream = await fetch(url, {
      method: request.method,
      headers,
      body,
    })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 })
  }

  const text = await upstream.text()
  const res = new NextResponse(text, { status: upstream.status })
  res.headers.set('Content-Type', 'application/json')

  // Relay Set-Cookie headers so JWT cookies land in the browser
  const setCookies = upstream.headers.getSetCookie?.() ?? []
  for (const cookie of setCookies) {
    res.headers.append('Set-Cookie', cookie)
  }

  return res
}

export const GET = handler
export const POST = handler
export const DELETE = handler
