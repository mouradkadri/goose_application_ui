import { cursorAt } from '../cursor'
import { cl } from '../motion'
import { ClickRipple } from './ClickRipple'

function ArrowCursor({ hand }: { hand: boolean }) {
  return (
    <svg
      width={hand ? 22 : 20}
      height={hand ? 26 : 24}
      viewBox="0 0 11 18"
      style={{
        display: 'block',
        filter: 'drop-shadow(0 2px 4px rgba(28,21,16,0.45))',
        transform: hand ? 'rotate(38deg)' : 'none',
      }}
    >
      <path
        d="M 0 0 L 0 15 L 4 11 L 7 17 L 9 16 L 6 10 L 11 10 Z"
        fill="white"
        stroke="#1c1510"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Cursor({ frame }: { frame: number; fps: number }) {
  const { x, y, variant, clickFrame } = cursorAt(frame)

  // Click-press shrink
  let scale = 1
  if (clickFrame !== null) {
    const d = Math.abs(frame - clickFrame)
    scale = cl(d, [0, 3, 6], [0.82, 0.82, 1])
  }

  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 9999, pointerEvents: 'none' }}>
      {clickFrame !== null && <ClickRipple frame={frame} clickFrame={clickFrame} />}
      <div style={{ transform: `scale(${scale})`, transformOrigin: '0 0' }}>
        <ArrowCursor hand={variant === 'hand'} />
      </div>
    </div>
  )
}
