import { Check } from 'lucide-react'
import { T } from '../theme'
import { cl } from '../motion'

export function Toast({ frame, start, label }: { frame: number; start: number; label: string }) {
  const opacity = cl(frame, [start, start + 8, start + 34, start + 42], [0, 1, 1, 0])
  if (opacity <= 0.001) return null
  const y = cl(frame, [start, start + 10], [24, 0])

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 26,
        transform: `translateX(-50%) translateY(${y}px)`,
        opacity,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '10px 16px',
        background: T.raised,
        border: `1px solid ${T.amberGlow}`,
        borderRadius: 12,
        boxShadow: '0 14px 34px rgba(28,21,16,0.16)',
        zIndex: 600,
      }}
    >
      <div
        style={{
          width: 20,
          height: 20,
          borderRadius: '50%',
          background: 'rgba(45,138,86,0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Check size={13} color={T.success} strokeWidth={3} />
      </div>
      <span style={{ fontSize: 13.5, fontWeight: 600, color: T.ink }}>{label}</span>
    </div>
  )
}
