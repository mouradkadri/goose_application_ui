import { L } from '../geometry'
import { Callout } from './Callout'

// 4 callouts — one per major moment. All positioned at y=698 (bottom of content
// panel, y:104–740), where every scene has empty space below its main content.
export function Callouts({ frame }: { frame: number; fps: number }) {
  const bl = L.callout.bottomLeft    // x=350, y=698, side='right'  → floats left side
  const br = L.callout.bottomRight   // x=850, y=698, side='left'   → floats right side

  return (
    <>
      {/* Upload: resume dropped */}
      <Callout frame={frame} start={28}  end={70}  x={bl.x} y={bl.y} side={bl.side} title="PDF dropped"      sub="Parsing resume now" />
      {/* Parse: skills extracted */}
      <Callout frame={frame} start={82}  end={148} x={br.x} y={br.y} side={br.side} title="23 skills found"  sub="in 2.1 seconds" />
      {/* Matches: score highlight */}
      <Callout frame={frame} start={192} end={270} x={br.x} y={br.y} side={br.side} title="94% fit"          sub="ranked to your resume" />
      {/* Cover letter: personalized */}
      <Callout frame={frame} start={345} end={415} x={bl.x} y={bl.y} side={bl.side} title="Tailored letter"  sub="to Northbeam's stack" />
    </>
  )
}
