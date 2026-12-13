import { T } from '../theme'
import { cl } from '../motion'

// Expanding ring + flash at a click location.
export function ClickRipple({ frame, clickFrame }: { frame: number; clickFrame: number }) {
  const local = frame - clickFrame
  if (local < 0 || local > 16) return null
  const scale = cl(local, [0, 16], [0.2, 1.6])
  const opacity = cl(local, [0, 4, 16], [0, 0.6, 0])
  const size = 44
  return (
    <div
      style={{
        position: 'absolute',
        left: -size / 2,
        top: -size / 2,
        width: size,
        height: size,
        borderRadius: '50%',
        border: `2px solid ${T.brand}`,
        transform: `scale(${scale})`,
        opacity,
        pointerEvents: 'none',
      }}
    />
  )
}
