import { NextRequest, NextResponse } from 'next/server'
import { upstreamError } from '@/lib/api-error'
import { proxyHeaders } from '@/lib/backend-auth'

// POST /api/generate/outreach/ → /generate/outreach/
export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_URL
  if (!backendUrl) return NextResponse.json({ error: 'BACKEND_URL not set.' }, { status: 500 })
  const body = await request.json()
  const upstream = await fetch(`${backendUrl}/generate/outreach/`, {
    method: 'POST',
    headers: proxyHeaders(request, { 'Content-Type': 'application/json' }),
    body: JSON.stringify(body),
  })
  const text = await upstream.text()
  if (!upstream.ok) return upstreamError(text, upstream.status)
  return new NextResponse(text, { status: 200, headers: { 'Content-Type': 'application/json' } })
}
