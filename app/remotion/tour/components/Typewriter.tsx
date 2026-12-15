import React from 'react'
import { T } from '../theme'
import { typeText } from '../motion'

export function Typewriter({
  frame,
  start,
  text,
  cps = 1.5,
  style,
  caret = true,
}: {
  frame: number
  start: number
  text: string
  cps?: number
  style?: React.CSSProperties
  caret?: boolean
}) {
  const shown = typeText(frame, start, text, cps)
  const done = shown.length >= text.length
  const caretOn = !done && Math.floor(frame / 8) % 2 === 0

  return (
    <span style={{ whiteSpace: 'pre-wrap', ...style }}>
      {shown}
      {caret && (
        <span style={{ opacity: caretOn ? 1 : 0, color: T.brand, fontWeight: 400 }}>|</span>
      )}
    </span>
  )
}
