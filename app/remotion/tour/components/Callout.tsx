import { T } from '../theme'
import { cl } from '../motion'

type Side = 'left' | 'right'

// Floating annotation badge. No tip — just a clean pill that floats in
// the bottom margin of the content area, well clear of scene content.
export function Callout({
  frame,
  start,
  end,
  x,
  y,
  side,
  title,
  sub,
}: {
  frame: number
  start: number
  end: number
  x: number
  y: number
  side: Side
  title: string
  sub: string
}) {
  const opacity = cl(frame, [start, start + 8, end - 8, end], [0, 1, 1, 0])
  if (opacity <= 0.001) return null

  // Gentle ambient float
  const float = Math.sin((frame - start) / 16) * 2.5
  // Slide in from the side
  const slideX = cl(frame, [start, start + 10], [side === 'right' ? -16 : 16, 0])

  const w = 160
  const left = side === 'right' ? x + 18 : x - w - 18

  return (
    <div
      style={{
        position: 'absolute',
        left: left + slideX,
        top: y - 30 + float,
        width: w,
        zIndex: 500,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          background: T.raised,
          border: `1px solid ${T.amberGlow}`,
          borderRadius: 11,
          padding: '10px 14px',
          boxShadow: '0 10px 28px rgba(28,21,16,0.14)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 3 }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: T.amber, flexShrink: 0 }} />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: T.ink, lineHeight: 1 }}>{title}</span>
        </div>
        <span style={{ fontSize: 11.5, color: T.stone, lineHeight: 1.3, display: 'block', paddingLeft: 14 }}>{sub}</span>
      </div>
    </div>
  )
}
