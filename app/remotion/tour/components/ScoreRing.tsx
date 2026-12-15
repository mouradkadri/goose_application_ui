import { T } from '../theme'
import { cl } from '../motion'

// Circular progress ring that draws from 0 to `score` starting at `start`.
export function ScoreRing({
  frame,
  start,
  score,
  size = 52,
}: {
  frame: number
  start: number
  score: number
  size?: number
}) {
  const stroke = 5
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  const progress = cl(frame, [start, start + 26], [0, score / 100])
  const offset = circ * (1 - progress)
  const shown = Math.round(cl(frame, [start, start + 26], [0, score]))

  const color = score >= 85 ? T.success : score >= 70 ? T.brand : T.amber

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={T.border} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 15,
          fontWeight: 700,
          color,
        }}
      >
        {shown}
      </div>
    </div>
  )
}
