import React from 'react'
import { T } from '../theme'

export function Chip({
  label,
  tone = 'default',
  style,
}: {
  label: string
  tone?: 'default' | 'match' | 'gap' | 'amber'
  style?: React.CSSProperties
}) {
  const tones = {
    default: { bg: T.surface, border: T.border, color: T.stone },
    match:   { bg: 'rgba(45,138,86,0.10)', border: 'rgba(45,138,86,0.30)', color: T.success },
    gap:     { bg: 'rgba(190,70,50,0.08)', border: 'rgba(190,70,50,0.25)', color: '#b0493a' },
    amber:   { bg: T.amberSoft, border: T.amberGlow, color: T.brand },
  }[tone]

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 10px',
        fontSize: 12,
        fontWeight: 600,
        borderRadius: 999,
        background: tones.bg,
        border: `1px solid ${tones.border}`,
        color: tones.color,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {label}
    </span>
  )
}
