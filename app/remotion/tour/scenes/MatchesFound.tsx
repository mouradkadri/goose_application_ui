import { T } from '../theme'
import { TL } from '../timeline'
import { cl, pop } from '../motion'

export function MatchesFound({ frame, fps }: { frame: number; fps: number }) {
  const { start, duration } = TL.matchFound
  const local = frame - start
  const opacity = cl(frame, [start, start + 6, start + duration - 6, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  // "847" shrinks away, "47 matches found" pill pops in
  const bigOp = cl(local, [0, 8], [1, 0])
  const bigScale = cl(local, [0, 8], [1, 0.6])

  const popV = pop(local - 4, fps)
  const pillScale = 0.6 + popV * 0.4

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
      }}
    >
      <div style={{ position: 'absolute', opacity: bigOp, transform: `scale(${bigScale})`, fontSize: 56, fontWeight: 800, color: T.subtle }}>
        847
      </div>

      <div
        style={{
          transform: `scale(${pillScale})`,
          opacity: cl(local, [4, 10], [0, 1]),
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '14px 24px',
          background: T.amberSoft,
          border: `1.5px solid ${T.amberGlow}`,
          borderRadius: 999,
        }}
      >
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: T.amber }} />
        <span style={{ fontSize: 26, fontWeight: 800, color: T.brand }}>47 matches</span>
        <span style={{ fontSize: 18, fontWeight: 600, color: T.ink }}>found</span>
      </div>
      <div style={{ opacity: cl(local, [8, 14], [0, 1]), fontSize: 13.5, color: T.stone }}>
        Ranked by fit to your resume
      </div>
    </div>
  )
}
