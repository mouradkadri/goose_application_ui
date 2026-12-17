/**
 * A same-site path to send someone to after signing in, or `fallback`.
 * Rejects "//evil.com", "/\evil.com" and full URLs, which browsers would treat as another site.
 */
export function safePath(raw: string | null | undefined, fallback: string): string {
  if (!raw) return fallback
  if (!raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return fallback
  return raw
}
