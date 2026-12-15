import { T } from '../theme'
import { cl } from '../motion'

export function ProgressBar({
  frame,
  start,
  dur,
  to = 1,
  height = 8,
  shimmer = false,
}: {
  frame: number
  start: number
  dur: number
  to?: number
  height?: number
  shimmer?: boolean
}) {
  const p = cl(frame, [start, start + dur], [0, to])
  const shimmerX = shimmer ? cl((frame - start) % 40, [0, 40], [-40, 240]) : 0
  return (
    <div
      style={{
        width: '100%',
        height,
        borderRadius: height / 2,
        background: T.border,
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      <div
        style={{
          height: '100%',
          width: `${p * 100}%`,
          borderRadius: height / 2,
          background: `linear-gradient(90deg, ${T.amber}, ${T.brand})`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {shimmer && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: shimmerX,
              width: 40,
              height: '100%',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)',
            }}
          />
        )}
      </div>
    </div>
  )
}
