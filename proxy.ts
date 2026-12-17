import { createHmac, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { proxyHeaders } from '@/lib/backend-auth'
import { safePath } from '@/lib/safe-path'

// Only the signed-in app is gated. Everything else (landing, auth pages, legal,
// assets) passes through, so a mistyped URL reaches app/not-found.tsx.
const PROTECTED_PREFIXES = ['/workspace', '/job-tracker']

// Sign-in pages: someone already signed in is sent on to the app instead.
const AUTH_PAGES = ['/login', '/register']

// API routes that handle auth themselves: never refresh tokens in front of them.
const AUTH_API_PREFIXES = ['/api/auth-backend', '/api/auth', '/api/oauth']

const matches = (pathname: string, prefixes: string[]) =>
  prefixes.some(p => pathname === p || pathname.startsWith(`${p}/`))

/**
 * True if `token` is an unexpired access JWT (HS256) signed with JWT_SECRET,
 * the same secret the backend uses. Without JWT_SECRET it returns null
 * ("can't tell") and the caller asks the backend instead.
 */
function verifyAccessToken(token: string): boolean | null {
  const secret = process.env.JWT_SECRET
  if (!secret) return null
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [header, payload, signature] = parts
  try {
    const head = JSON.parse(Buffer.from(header, 'base64url').toString('utf8')) as { alg?: string }
    if (head.alg !== 'HS256') return false
    const expected = createHmac('sha256', secret).update(`${header}.${payload}`).digest()
    const given = Buffer.from(signature, 'base64url')
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string; exp?: number; refresh?: boolean
    }
    if (!claims.sub || claims.refresh) return false
    return typeof claims.exp === 'number' && claims.exp > Date.now() / 1000 + 5
  } catch {
    return false
  }
}

async function backendSaysSignedIn(request: NextRequest): Promise<boolean> {
  const backend = process.env.BACKEND_URL
  if (!backend) return false
  try {
    const res = await fetch(`${backend}/auth/me`, { headers: proxyHeaders(request), cache: 'no-store' })
    return res.ok
  } catch {
    return false
  }
}

async function hasValidAccess(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get('gj_token')?.value
  if (!token) return false
  const local = verifyAccessToken(token)
  return local ?? (await backendSaysSignedIn(request))
}

/** Swap the refresh cookie for fresh tokens. Returns the backend's Set-Cookie headers. */
async function refreshTokens(request: NextRequest): Promise<string[] | null> {
  const backend = process.env.BACKEND_URL
  if (!backend || !request.cookies.get('gj_refresh')) return null
  try {
    const res = await fetch(`${backend}/auth/refresh`, {
      method: 'POST',
      headers: proxyHeaders(request),
      cache: 'no-store',
    })
    if (!res.ok) return null
    const cookies = res.headers.getSetCookie?.() ?? []
    return cookies.length ? cookies : null
  } catch {
    return null
  }
}

/** Rebuild the request's Cookie header with the new token values from Set-Cookie. */
function withRefreshedCookies(request: NextRequest, setCookies: string[]): Headers {
  const jar = new Map(request.cookies.getAll().map(c => [c.name, c.value]))
  for (const sc of setCookies) {
    const [pair] = sc.split(';')
    const eq = pair.indexOf('=')
    if (eq > 0) jar.set(pair.slice(0, eq).trim(), pair.slice(eq + 1).trim())
  }
  const headers = new Headers(request.headers)
  headers.set('cookie', [...jar].map(([k, v]) => `${k}=${v}`).join('; '))
  return headers
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Only a valid access token counts here (no refresh), so a stale session still sees the form.
  if (AUTH_PAGES.includes(pathname)) {
    if (request.cookies.get('gj_token') && (await hasValidAccess(request))) {
      const to = safePath(request.nextUrl.searchParams.get('from'), '/workspace')
      return NextResponse.redirect(new URL(to, request.url))
    }
    return NextResponse.next()
  }

  const isPage = matches(pathname, PROTECTED_PREFIXES)
  const isDataApi = pathname.startsWith('/api/') && !matches(pathname, AUTH_API_PREFIXES)
  if (!isPage && !isDataApi) return NextResponse.next()

  if (await hasValidAccess(request)) return NextResponse.next()

  // Access token missing or expired (it lives 15 minutes): try the refresh cookie,
  // and pass the new token on to this request as well as to the browser.
  const refreshed = await refreshTokens(request)
  if (refreshed) {
    const res = NextResponse.next({ request: { headers: withRefreshedCookies(request, refreshed) } })
    for (const c of refreshed) res.headers.append('Set-Cookie', c)
    return res
  }

  // API calls go on and get the backend's own 401 (public ones like /api/browse still work).
  if (isDataApi) return NextResponse.next()

  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('from', pathname + request.nextUrl.search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
