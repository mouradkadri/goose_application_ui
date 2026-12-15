import { T } from '../theme'
import { TL } from '../timeline'
import { cl, countUp } from '../motion'
import { KANBAN } from '../data'
import { Toast } from '../components/Toast'

const COLS = [
  { key: 'saved', title: 'Saved', tone: T.stone },
  { key: 'applied', title: 'Applied', tone: T.brand },
  { key: 'interview', title: 'Interview', tone: T.amber },
  { key: 'offer', title: 'Offer', tone: T.success },
] as const

function Card({ company, note }: { company: string; note?: string }) {
  return (
    <div
      style={{
        background: T.raised,
        border: `1px solid ${T.border}`,
        borderRadius: 9,
        padding: '9px 11px',
        marginBottom: 8,
      }}
    >
      <div style={{ fontSize: 12.5, fontWeight: 600, color: T.ink }}>{company}</div>
      {note ? <div style={{ fontSize: 11, color: T.amber, marginTop: 3, fontWeight: 600 }}>{note}</div> : null}
    </div>
  )
}

export function Tracker({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.tracker
  const opacity = cl(frame, [start, start + 8, start + duration - 6, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  const boardOp = cl(frame, [start + 6, start + 18], [0, 1])
  const appliedCount = countUp(frame, start + 14, 10, KANBAN.applied.length + 1)

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, padding: '22px 28px' }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: T.ink, marginBottom: 16 }}>Application tracker</div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, opacity: boardOp }}>
        {COLS.map(col => {
          const items =
            col.key === 'interview'
              ? KANBAN.interview
              : col.key === 'offer'
              ? KANBAN.offer
              : (KANBAN[col.key] as string[]).map(c => ({ company: c, note: '' }))
          const count = col.key === 'applied' ? appliedCount : items.length
          return (
            <div
              key={col.key}
              style={{
                background: T.surface,
                border: `1px solid ${T.border}`,
                borderRadius: 12,
                padding: 12,
                height: 440,
                overflow: 'hidden',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: col.tone }} />
                  <span style={{ fontSize: 12.5, fontWeight: 700, color: T.ink }}>{col.title}</span>
                </div>
                <span style={{ fontSize: 11.5, fontWeight: 600, color: T.stone }}>{count}</span>
              </div>
              {col.key === 'offer' && items.length === 0 ? (
                <div style={{ fontSize: 11.5, color: T.subtle, textAlign: 'center', marginTop: 20 }}>—</div>
              ) : (
                items.map((it, i) => <Card key={i} company={it.company} note={it.note} />)
              )}
            </div>
          )
        })}
      </div>

      <Toast frame={frame} start={start + 2} label="Added to tracker" />
    </div>
  )
}
