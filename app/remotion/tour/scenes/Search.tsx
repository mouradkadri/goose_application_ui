import { Check, Loader2 } from 'lucide-react'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl, countUp } from '../motion'
import { BOARDS } from '../data'
import { ProgressBar } from '../components/ProgressBar'

const STATUSES = ['Querying LinkedIn…', 'Deduplicating listings…', 'Normalizing salaries…', 'Scoring against resume…']

export function Search({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.search
  const local = frame - start
  const opacity = cl(frame, [start, start + 8, start + duration - 6, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  const total = countUp(frame, start + 6, 40, 847)
  const statusIdx = Math.min(STATUSES.length - 1, Math.floor(local / 12))

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, padding: '26px 32px' }}>
      <div style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>Searching job boards</div>
      <div style={{ fontSize: 13, color: T.stone, marginTop: 4, marginBottom: 20 }}>Across 20+ sources, in parallel</div>

      {/* Board grid 4x2 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {BOARDS.map((b, i) => {
          const st = start + 6 + i * 4
          const op = cl(frame, [st, st + 6], [0, 1])
          const spinDone = local >= 6 + i * 4 + 20
          const count = countUp(frame, st + 20, 12, b.count)
          return (
            <div
              key={b.id}
              style={{
                opacity: op,
                background: T.raised,
                border: `1px solid ${spinDone ? T.amberGlow : T.border}`,
                borderRadius: 12,
                padding: '12px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: T.surface,
                  border: `1px solid ${T.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  color: T.stone,
                  flexShrink: 0,
                }}
              >
                {b.initial}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: T.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {b.name}
                </div>
                <div style={{ fontSize: 11, color: T.stone }}>{spinDone ? `${count} roles` : 'searching…'}</div>
              </div>
              {spinDone ? (
                <Check size={15} color={T.success} strokeWidth={3} />
              ) : (
                <div style={{ transform: `rotate(${(local * 12) % 360}deg)` }}>
                  <Loader2 size={15} color={T.amber} />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Big counter + progress */}
      <div
        style={{
          background: T.surface,
          border: `1px solid ${T.border}`,
          borderRadius: 14,
          padding: '18px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 12 }}>
          <span style={{ fontSize: 40, fontWeight: 800, color: T.ink, lineHeight: 1 }}>{total.toLocaleString('en-US')}</span>
          <span style={{ fontSize: 14, color: T.stone }}>listings gathered</span>
        </div>
        <ProgressBar frame={frame} start={start + 6} dur={40} height={8} shimmer />
        <div style={{ fontSize: 12.5, color: T.stone, marginTop: 12 }}>{STATUSES[statusIdx]}</div>
      </div>
    </div>
  )
}
