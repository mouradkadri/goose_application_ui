import { Sparkles, FileText } from 'lucide-react'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl, typeText } from '../motion'
import { LETTER_TEXT } from '../data'

export function CoverLetter({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.coverLetter
  const opacity = cl(frame, [start, start + 10, start + duration - 8, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  // Typing starts 20 frames in. Speed 1.5 chars/frame = 50 chars/s — readable.
  const typeStart = start + 20
  const shown = typeText(frame, typeStart, LETTER_TEXT, 1.5)
  const done = shown.length >= LETTER_TEXT.length
  const caretOn = !done && Math.floor(frame / 8) % 2 === 0

  // Highlight on the key phrase appears at start+80 — after "RAG systems with
  // FastAPI and ChromaDB" is fully typed (~60 chars × 0.67s each = 40 frames in).
  const hlStart = start + 80
  const hlWidth = cl(frame, [hlStart, hlStart + 16], [0, 100])

  // The "Drafting" badge switches to "Done" once typing is complete
  const badgeLabel = done ? 'Done ✓' : 'Drafting…'

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, padding: '24px 32px' }}>
      {/* Editor header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <FileText size={18} color={T.brand} />
          <div>
            <div style={{ fontSize: 15.5, fontWeight: 700, color: T.ink }}>Cover letter · Northbeam</div>
            <div style={{ fontSize: 12, color: T.stone }}>AI Engineer</div>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            padding: '6px 12px',
            background: done ? 'rgba(45,138,86,0.10)' : T.amberSoft,
            border: `1px solid ${done ? 'rgba(45,138,86,0.30)' : T.amberGlow}`,
            borderRadius: 999,
            fontSize: 12,
            fontWeight: 600,
            color: done ? T.success : T.brand,
          }}
        >
          {!done && <Sparkles size={13} />}
          {badgeLabel}
        </div>
      </div>

      {/* Paper */}
      <div
        style={{
          background: T.raised,
          border: `1px solid ${T.border}`,
          borderRadius: 14,
          padding: '28px 32px',
          height: 470,
          boxShadow: '0 8px 24px rgba(28,21,16,0.06)',
          position: 'relative',
        }}
      >
        <div style={{ fontSize: 15, lineHeight: 1.75, color: T.ink, whiteSpace: 'pre-wrap', position: 'relative' }}>
          {/* Highlight band behind the RAG/FastAPI phrase on line 3 */}
          <div
            style={{
              position: 'absolute',
              top: 54,
              left: 0,
              height: 26,
              width: `${hlWidth}%`,
              maxWidth: '100%',
              background: T.amberSoft,
              borderRadius: 4,
              zIndex: 0,
            }}
          />
          <span style={{ position: 'relative', zIndex: 1 }}>
            {shown}
            {caret(caretOn)}
          </span>
        </div>
      </div>
    </div>
  )
}

function caret(on: boolean) {
  return <span style={{ opacity: on ? 1 : 0, color: T.brand, fontWeight: 300 }}>|</span>
}
