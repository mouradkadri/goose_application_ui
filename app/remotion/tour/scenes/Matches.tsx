import { T } from '../theme'
import { TL } from '../timeline'
import { cl } from '../motion'
import { JOBS, COMPANY } from '../data'
import { ScoreRing } from '../components/ScoreRing'
import { Chip } from '../components/Chip'

export function Matches({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.matches
  const local = frame - start
  const opacity = cl(frame, [start, start + 8, start + duration - 6, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  // Cards stagger in slowly so the viewer can read each one (14 frames = 0.47s apart)
  // All 4 cards visible by frame start+52. Expand at start+70 — after all are shown.
  const expandStart = start + 70
  const expand = cl(frame, [expandStart, expandStart + 18], [0, 1])

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, padding: '20px 28px 0' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: T.ink }}>47 matches · ranked by fit</div>
        <div style={{ fontSize: 12.5, color: T.stone }}>Showing top 4</div>
      </div>

      {JOBS.map((job, i) => {
        const st = start + 10 + i * 14   // stagger: 10, 24, 38, 52
        const op = cl(frame, [st, st + 12], [0, 1])
        const y  = cl(frame, [st, st + 12], [20, 0])
        const isTop = i === 0

        const baseH = 92
        const extra = isTop ? expand * 118 : 0

        return (
          <div
            key={job.id}
            style={{
              opacity: op,
              transform: `translateY(${y}px)`,
              marginBottom: 12,
              background: isTop ? T.amberSoft : T.raised,
              border: `1px solid ${isTop ? T.amberGlow : T.border}`,
              borderRadius: 14,
              padding: 16,
              height: baseH + extra,
              overflow: 'hidden',
              transition: 'none',
            }}
          >
            {/* Card header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 10,
                  background: T.surface,
                  border: `1px solid ${T.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 16,
                  fontWeight: 700,
                  color: T.stone,
                  flexShrink: 0,
                }}
              >
                {job.company[0]}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15.5, fontWeight: 700, color: T.ink }}>{job.role}</div>
                <div style={{ fontSize: 13, color: T.stone, marginTop: 3 }}>
                  {job.company} · {job.location} · {job.salary}
                </div>
              </div>
              <ScoreRing frame={frame} start={st + 8} score={job.score} />
            </div>

            {/* Expanded "Why it fits" detail for the top card */}
            {isTop && expand > 0.02 && (
              <div style={{ opacity: expand, marginTop: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: T.subtle, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Why it fits
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 14 }}>
                  {COMPANY.matchStack.map(s => (
                    <Chip key={s} label={`✓ ${s}`} tone="match" />
                  ))}
                  <Chip label="Kubernetes — gap" tone="gap" />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <div
                    style={{
                      padding: '9px 18px',
                      background: T.surface,
                      color: T.ink,
                      fontSize: 13,
                      fontWeight: 600,
                      borderRadius: 9,
                      border: `1px solid ${T.border}`,
                    }}
                  >
                    View company
                  </div>
                  <div
                    style={{
                      padding: '9px 18px',
                      background: T.brand,
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 600,
                      borderRadius: 9,
                    }}
                  >
                    Generate letter
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
