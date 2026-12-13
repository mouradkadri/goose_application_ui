import { Upload as UploadIcon } from 'lucide-react'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl } from '../motion'

// Crossfades back to the empty upload state to seal the loop.
export function LoopOut({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.loopOut
  // Fade in over the scene, stay full at the very end so it matches frame 0.
  const opacity = cl(frame, [start, start + 14, start + duration], [0, 1, 1])
  if (opacity <= 0) return null

  const dzW = 480
  const dzH = 300
  const dzCx = 320
  const dzCy = 266

  return (
    <div style={{ position: 'absolute', inset: 0, opacity, background: T.raised }}>
      <div style={{ padding: '26px 32px 0' }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>Upload your resume</div>
        <div style={{ fontSize: 13.5, color: T.stone, marginTop: 4 }}>One PDF. We read the rest.</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: dzCx - dzW / 2,
          top: dzCy - dzH / 2,
          width: dzW,
          height: dzH,
          border: `2px dashed ${T.borderHi}`,
          borderRadius: 16,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 14,
            background: T.surface,
            border: `1px solid ${T.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <UploadIcon size={24} color={T.stone} strokeWidth={2} />
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, color: T.ink }}>Drop your resume</div>
        <div style={{ fontSize: 12.5, color: T.subtle }}>PDF or DOCX, up to 5 MB</div>
      </div>
    </div>
  )
}
