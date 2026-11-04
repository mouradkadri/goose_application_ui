import { NextRequest, NextResponse } from 'next/server'
import { proxyHeaders } from '@/lib/backend-auth'

const backend = () => {
  const url = process.env.BACKEND_URL
  if (!url) throw new Error('BACKEND_URL not set')
  return url
}

async function handler(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params
  const backendPath = path.join('/')
  const url = `${backend()}/billing/${backendPath}`

  const isWebhook = backendPath === 'webhook'

  let headers: Record<string, string>
  let body: ArrayBuffer | string | undefined

  if (isWebhook) {
    // Forward raw body + Stripe-Signature for webhook signature verification
    headers = { 'content-type': request.headers.get('content-type') || 'application/json' }
    const stripeSig = request.headers.get('stripe-signature')
    if (stripeSig) headers['stripe-signature'] = stripeSig
    body = await request.arrayBuffer()
  } else {
    headers = proxyHeaders(request, { 'Content-Type': 'application/json' })
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      body = await request.text()
    }
  }

  let upstream: Response
  try {
    upstream = await fetch(url, { method: request.method, headers, body: body as BodyInit })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 })
  }

  const text = await upstream.text()
  return new NextResponse(text, {
    status: upstream.status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export const GET = handler
export const POST = handler
