'use client'
import { AbsoluteFill, useCurrentFrame, useVideoConfig, random } from 'remotion'
import { T } from './theme'
import { cl } from './motion'
import { AppWindow } from './components/AppWindow'
import { Sidebar } from './components/Sidebar'
import { Cursor } from './components/Cursor'
import { Callouts } from './components/Callouts'
import { Upload } from './scenes/Upload'
import { Parse } from './scenes/Parse'
import { Matches } from './scenes/Matches'
import { CoverLetter } from './scenes/CoverLetter'
import { LoopOut } from './scenes/LoopOut'

// Zoom timeline — each keyframe specifies (scale, origin-x, origin-y).
// Scale zooms IN on the focus point so the viewer can read fine detail.
// Values are intentionally gentle (≤1.11×) to stay cinematic not dizzying.
//
//  frame  |  what's on screen               | scale | focus
//  -------|----------------------------------|-------|--------------------
//  0      |  upload landing (before drop)   | 1.00  | canvas center
//  10     |  resume drops into zone         | 1.09  | drop zone
//  36     |  parse begins, wide view        | 1.00  | canvas center
//  55     |  skill chips appear             | 1.07  | skills right panel
//  100    |  profile rows appear            | 1.05  | profile area
//  160    |  matches list fades in          | 1.00  | canvas center
//  192    |  cursor on first card           | 1.08  | first card header
//  234    |  expanded "why it fits" detail  | 1.11  | expanded card
//  295    |  cover letter scene opens       | 1.00  | canvas center
//  320    |  text starts typing             | 1.08  | editor paper
//  390    |  highlight wipe on key phrase   | 1.05  | highlight area
//  415    |  loop-out begins                | 1.00  | canvas center
//  450    |  loop complete                  | 1.00  | canvas center
const Z_F  = [  0,   10,   36,   55,  100,  160,  192,  234,  295,  320,  390,  415,  450]
const Z_SC = [1.00, 1.09, 1.00, 1.07, 1.05, 1.00, 1.08, 1.11, 1.00, 1.08, 1.05, 1.00, 1.00]
const Z_OX = [ 640,  640,  640,  870,  870,  640,  740,  740,  640,  720,  640,  640,  640]
const Z_OY = [ 400,  370,  400,  280,  430,  400,  210,  310,  400,  400,  380,  400,  400]

function Background({ frame }: { frame: number }) {
  const gx = 640 + Math.sin(frame / 90) * 120
  const gy = 400 + Math.cos(frame / 110) * 90
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `radial-gradient(${T.borderHi} 1px, transparent 1px)`,
          backgroundSize: '26px 26px',
          opacity: 0.35,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: gx - 300,
          top: gy - 300,
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${T.amberGlow} 0%, transparent 65%)`,
          filter: 'blur(20px)',
          opacity: 0.7,
        }}
      />
    </>
  )
}

export function TourComposition() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  void random

  const zScale = cl(frame, Z_F, Z_SC)
  const zOx    = cl(frame, Z_F, Z_OX)
  const zOy    = cl(frame, Z_F, Z_OY)

  return (
    <AbsoluteFill style={{ background: T.bg, fontFamily: T.font, overflow: 'hidden' }}>
      {/* Zoom wrapper — entire scene scales around the scene-specific focus point */}
      <div
        style={{
          width: 1280,
          height: 800,
          transformOrigin: `${zOx}px ${zOy}px`,
          transform: `scale(${zScale})`,
          willChange: 'transform',
        }}
      >
        <Background frame={frame} />

        <AppWindow>
          <Sidebar frame={frame} fps={fps} />
          <div
            style={{
              position: 'absolute',
              left: 200,
              top: 44,
              right: 0,
              bottom: 0,
              overflow: 'hidden',
            }}
          >
            <Upload      frame={frame} fps={fps} />
            <Parse       frame={frame} fps={fps} />
            <Matches     frame={frame} fps={fps} />
            <CoverLetter frame={frame} fps={fps} />
            <LoopOut     frame={frame} fps={fps} />
          </div>
        </AppWindow>

        <Callouts frame={frame} fps={fps} />
        <Cursor   frame={frame} fps={fps} />
      </div>
    </AbsoluteFill>
  )
}
