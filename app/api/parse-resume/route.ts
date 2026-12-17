import { NextRequest, NextResponse } from 'next/server'
import { upstreamError } from '@/lib/api-error'
import { proxyHeaders } from '@/lib/backend-auth'

export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_URL
  if (!backendUrl) return NextResponse.json({ error: 'BACKEND_URL not set.' }, { status: 500 })
  const formData = await request.formData()
  const upstream = await fetch(`${backendUrl}/parse-resume/`, { method: 'POST', headers: proxyHeaders(request), body: formData })
  const text = await upstream.text()
  if (!upstream.ok) return upstreamError(text, upstream.status)
  return new NextResponse(text, { status: 200, headers: { 'Content-Type': 'application/json' } })
}
