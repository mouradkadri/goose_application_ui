import { Upload as UploadIcon, FileText, Check } from 'lucide-react'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl } from '../motion'
import { ProgressBar } from '../components/ProgressBar'

// Scene-local coordinate system: content container origin is (320,104) absolute.
// Drop zone absolute center (640,370) -> local (320,266).
export function Upload({ frame }: { frame: number; fps: number }) {
  const { start, duration } = TL.upload
  const local = frame - start
  const opacity = cl(frame, [start, start + 8, start + duration - 6, start + duration], [0, 1, 1, 0])
  if (opacity <= 0) return null

  const dzW = 480
  const dzH = 300
  const dzCx = 320
  const dzCy = 266

  // Resume card flies from bottom-right corner into center (frames 8..24 local)
  const cardX = cl(local, [8, 24], [560, dzCx])
  const cardY = cl(local, [8, 24], [430, dzCy])
  const cardScale = cl(local, [8, 24, 28], [0.7, 1, 1])
  const cardOpacity = cl(local, [6, 12], [0, 1])
  const dropped = local >= 24

  const borderColor = dropped ? T.amber : T.borderHi
  const dzBg = cl(local, [24, 30], [0, 1]) // amber tint strength after drop
  const checkOp = cl(local, [34, 40], [0, 1])

  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      {/* Header */}
      <div style={{ padding: '26px 32px 0' }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: T.ink }}>Upload your resume</div>
        <div style={{ fontSize: 13.5, color: T.stone, marginTop: 4 }}>One PDF. We read the rest.</div>
      </div>

      {/* Drop zone */}
      <div
        style={{
          position: 'absolute',
          left: dzCx - dzW / 2,
          top: dzCy - dzH / 2,
          width: dzW,
          height: dzH,
          border: `2px dashed ${borderColor}`,
          borderRadius: 16,
          background: dropped ? `rgba(232,147,58,${0.07 * dzBg})` : 'transparent',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        {!dropped && (
          <>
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
          </>
        )}
      </div>

      {/* Resume card (flies in, then settles with progress) */}
      <div
        style={{
          position: 'absolute',
          left: cardX - 110,
          top: cardY - 52,
          width: 220,
          opacity: cardOpacity,
          transform: `scale(${cardScale})`,
          transformOrigin: 'center',
        }}
      >
        <div
          style={{
            background: T.raised,
            border: `1px solid ${dropped ? T.amberGlow : T.borderHi}`,
            borderRadius: 12,
            padding: 14,
            boxShadow: '0 10px 28px rgba(28,21,16,0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div
              style={{
                width: 30,
                height: 36,
                borderRadius: 6,
                background: 'rgba(232,147,58,0.9)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FileText size={16} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: T.ink }}>resume.pdf</div>
              <div style={{ fontSize: 11.5, color: T.stone, marginTop: 2 }}>142 KB</div>
            </div>
            {dropped && (
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: 'rgba(45,138,86,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  opacity: checkOp,
                }}
              >
                <Check size={12} color={T.success} strokeWidth={3} />
              </div>
            )}
          </div>
          {dropped ? (
            <ProgressBar frame={frame} start={start + 24} dur={14} height={6} />
          ) : (
            [82, 64, 90].map((w, i) => (
              <div
                key={i}
                style={{ height: 6, background: T.border, borderRadius: 3, width: `${w}%`, marginBottom: i < 2 ? 7 : 0 }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}
