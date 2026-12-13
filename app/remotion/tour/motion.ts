import { interpolate, spring } from 'remotion'

type Clamp = { extrapolateLeft: 'clamp'; extrapolateRight: 'clamp' }
const C: Clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }

export function cl(frame: number, keys: number[], vals: number[]) {
  return interpolate(frame, keys, vals, C)
}

export function fadeUp(frame: number, start: number, dist = 12) {
  const op = cl(frame, [start, start + 10], [0, 1])
  const y = cl(frame, [start, start + 10], [dist, 0])
  return { opacity: op, transform: `translateY(${y}px)` }
}

export function countUp(frame: number, start: number, dur: number, to: number) {
  const v = cl(frame, [start, start + dur], [0, to])
  return Math.round(v)
}

export function drawPath(frame: number, start: number, dur: number) {
  return cl(frame, [start, start + dur], [1, 0]) // stroke-dashoffset fraction
}

export function typeText(frame: number, start: number, text: string, cps = 1.5) {
  const chars = cl(frame, [start, start + text.length / cps], [0, text.length])
  return text.slice(0, Math.round(chars))
}

// Spring presets
export function settle(frame: number, fps: number) {
  return spring({ frame, fps, config: { damping: 200 } })
}
export function pop(frame: number, fps: number) {
  return spring({ frame, fps, config: { damping: 12, mass: 0.6, stiffness: 180 } })
}
