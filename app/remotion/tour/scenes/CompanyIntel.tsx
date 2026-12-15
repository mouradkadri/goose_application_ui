import React from 'react'
import { TrendingUp } from 'lucide-react'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl } from '../motion'
import { COMPANY } from '../data'
import { Chip } from '../components/Chip'
import { random } from 'remotion'

function Section({ frame, start, title, children }: { frame: number; start: number; title: string; children: React.ReactNode }) {
  const op = cl(frame, [start, start + 10], [0, 1])
  const y = cl(frame, [start, start + 10], [10, 0])
  return (
    <div style={{ opacity: op, transform: `translateY(${y}px)`, marginBottom: 18 }}>
      <div style={{ fontSize: 11.5, fontWeight: 600, color: T.subtle, marginBottom: 9, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
        {title}
      </div>
      {children}
    </div>
  )
}

export function CompanyIntel({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.companyIntel
  const opacity = cl(frame, [start, start + 8, start + duration - 8, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  // Drawer slide-in from right edge
  const slide = cl(frame, [start, start + 14], [440, 0])

  const { salary } = COMPANY
  const range = salary.max - salary.min
  const youPct = ((salary.you - salary.min) / range) * 100

  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {/* Dimmed list hint behind drawer */}
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(28,21,16,0.04)' }} />

      <div
        style={{
          position: 'absolute',
          right: 0,
          top: 0,
          bottom: 0,
          width: 420,
          transform: `translateX(${slide}px)`,
          background: T.raised,
          borderLeft: `1px solid ${T.borderHi}`,
          boxShadow: '-20px 0 50px rgba(28,21,16,0.10)',
          padding: '24px 24px',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: T.ink }}>{COMPANY.name}</div>
          <div style={{ fontSize: 13, color: T.stone, marginTop: 4 }}>{COMPANY.desc}</div>
        </div>

        {/* Salary */}
        <Section frame={frame} start={start + 16} title="Salary range">
          <div style={{ position: 'relative', height: 8, borderRadius: 4, background: T.border, marginBottom: 8 }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 4, background: `linear-gradient(90deg, ${T.amber}, ${T.brand})` }} />
            <div
              style={{
                position: 'absolute',
                left: `${youPct}%`,
                top: -4,
                width: 4,
                height: 16,
                background: T.ink,
                borderRadius: 2,
                transform: 'translateX(-50%)',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: T.stone }}>
            <span>€{(salary.min / 1000).toFixed(0)}k</span>
            <span style={{ color: T.ink, fontWeight: 600 }}>You: €{(salary.you / 1000).toFixed(0)}k</span>
            <span>€{(salary.max / 1000).toFixed(0)}k</span>
          </div>
        </Section>

        {/* Tech stack */}
        <Section frame={frame} start={start + 24} title="Tech stack">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
            {COMPANY.stack.map(s => (
              <Chip key={s} label={s} tone={COMPANY.matchStack.includes(s) ? 'match' : 'default'} />
            ))}
          </div>
        </Section>

        {/* Hiring sparkline */}
        <Section frame={frame} start={start + 32} title="Hiring signal">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: 44, marginBottom: 8 }}>
            {Array.from({ length: 12 }).map((_, i) => {
              const h = 10 + random(`spark-${i}`) * 26 + (i > 8 ? 12 : 0)
              return <div key={i} style={{ flex: 1, height: h, background: i > 8 ? T.amber : T.borderHi, borderRadius: 2 }} />
            })}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12.5, color: T.success, fontWeight: 600 }}>
            <TrendingUp size={14} /> {COMPANY.hiringDelta}
          </div>
        </Section>

        {/* Interview steps */}
        <Section frame={frame} start={start + 40} title="Interview process">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {COMPANY.interview.map((step, i) => (
              <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div
                  style={{
                    padding: '5px 10px',
                    fontSize: 11.5,
                    fontWeight: 600,
                    background: T.surface,
                    border: `1px solid ${T.border}`,
                    borderRadius: 7,
                    color: T.ink,
                  }}
                >
                  {step}
                </div>
                {i < COMPANY.interview.length - 1 && <span style={{ color: T.subtle }}>→</span>}
              </div>
            ))}
          </div>
        </Section>

        {/* AI summary */}
        <Section frame={frame} start={start + 48} title="AI summary">
          <div
            style={{
              fontSize: 13,
              color: T.ink,
              lineHeight: 1.5,
              padding: '12px 14px',
              background: T.amberSoft,
              border: `1px solid ${T.amberGlow}`,
              borderRadius: 10,
            }}
          >
            {COMPANY.summary}
          </div>
        </Section>
      </div>
    </div>
  )
}
