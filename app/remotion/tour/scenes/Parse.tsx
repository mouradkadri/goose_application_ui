import { T } from '../theme'
import { TL } from '../timeline'
import { cl, countUp } from '../motion'
import { SKILLS } from '../data'
import { Chip } from '../components/Chip'

const PROFILE = [
  { label: 'Role',      value: 'AI / Full-stack Engineer' },
  { label: 'Seniority', value: 'Mid-level · 3 yrs' },
  { label: 'Focus',     value: 'RAG · voice agents · APIs' },
]

export function Parse({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.parse
  const local = frame - start
  const opacity = cl(frame, [start, start + 10, start + duration - 8, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  // Scan line: 40-frame sweep cycle, active for 115 local frames (≈ 2.8 full sweeps)
  const scanActive = local >= 8 && local <= 118
  const scanProgress = ((local - 8) % 40) / 40
  const scanTop = 24 + scanProgress * 240

  // Skill counter counts up over 60 frames (2s) — readable pace
  const skillCount = countUp(frame, start + 14, 60, 23)

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, display: 'flex' }}>
      {/* Left — resume preview with animated scan */}
      <div style={{ width: 360, padding: '26px 24px 26px 32px' }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: T.ink, marginBottom: 4 }}>Reading your resume</div>
        <div style={{ fontSize: 13, color: T.stone, marginBottom: 16 }}>Extracting skills and experience</div>

        <div
          style={{
            position: 'relative',
            background: T.raised,
            border: `1px solid ${T.border}`,
            borderRadius: 12,
            padding: 18,
            height: 300,
            overflow: 'hidden',
          }}
        >
          {/* Fake resume lines */}
          <div style={{ height: 10, width: '55%', background: T.borderHi, borderRadius: 3, marginBottom: 14 }} />
          {[92, 78, 85, 60, 88, 70, 95, 64, 80, 52].map((w, i) => (
            <div key={i} style={{ height: 7, width: `${w}%`, background: T.border, borderRadius: 3, marginBottom: 12 }} />
          ))}
          {/* Scan line */}
          {scanActive && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: scanTop,
                height: 2,
                background: `linear-gradient(90deg, transparent, ${T.amber} 35%, ${T.amber} 65%, transparent)`,
                boxShadow: `0 0 12px ${T.amberGlow}`,
              }}
            />
          )}
        </div>
      </div>

      {/* Right — extracted skills + profile */}
      <div style={{ flex: 1, padding: '26px 32px 26px 8px' }}>
        {/* Skills counter */}
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 14 }}>
          <span style={{ fontSize: 30, fontWeight: 800, color: T.brand }}>{skillCount}</span>
          <span style={{ fontSize: 14, color: T.stone }}>skills found</span>
        </div>

        {/* Skills chips — stagger over 50 frames so each chip is readable */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 22 }}>
          {SKILLS.map((s, i) => {
            const st = start + 20 + i * 6   // chips at 20, 26, 32… 74 — 54-frame window
            const op = cl(frame, [st, st + 10], [0, 1])
            const y  = cl(frame, [st, st + 10], [10, 0])
            return (
              <div key={s} style={{ opacity: op, transform: `translateY(${y}px)` }}>
                <Chip label={s} tone="amber" />
              </div>
            )
          })}
        </div>

        {/* Profile rows — appear after skills are established */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PROFILE.map((p, i) => {
            const st = start + 70 + i * 16   // rows at 70, 86, 102 — spread out
            const op = cl(frame, [st, st + 10], [0, 1])
            const y  = cl(frame, [st, st + 10], [10, 0])
            return (
              <div
                key={p.label}
                style={{
                  opacity: op,
                  transform: `translateY(${y}px)`,
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: T.surface,
                  border: `1px solid ${T.border}`,
                  borderRadius: 10,
                }}
              >
                <span style={{ fontSize: 11.5, fontWeight: 600, color: T.subtle, width: 70, textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                  {p.label}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: T.ink }}>{p.value}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
