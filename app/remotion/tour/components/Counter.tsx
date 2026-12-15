import React from 'react'
import { countUp } from '../motion'

export function Counter({
  frame,
  start,
  dur,
  to,
  style,
  suffix = '',
}: {
  frame: number
  start: number
  dur: number
  to: number
  style?: React.CSSProperties
  suffix?: string
}) {
  const v = countUp(frame, start, dur, to)
  return (
    <span style={style}>
      {v.toLocaleString('en-US')}
      {suffix}
    </span>
  )
}
