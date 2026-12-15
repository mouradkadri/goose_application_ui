import { FileText, LayoutList, PenLine } from 'lucide-react'
import { L } from '../geometry'
import { T } from '../theme'
import { TL } from '../timeline'
import { cl } from '../motion'

const ICONS = { FileText, LayoutList, PenLine } as const

// Which sidebar row is active at a given frame.
function activeIndex(frame: number): number {
  if (frame >= TL.coverLetter.start) return 2  // Letters
  if (frame >= TL.matches.start)     return 1  // Matches
  return 0                                      // Resume
}

export function Sidebar({ frame }: { frame: number; fps: number }) {
  const items = L.sidebarItems
  const rowH = 48

  // Smooth indicator slide: accumulate fraction as each scene transition fires.
  const targets = [TL.matches.start, TL.coverLetter.start]
  let indicatorPos = 0
  for (let i = 0; i < targets.length; i++) {
    indicatorPos += cl(frame, [targets[i], targets[i] + 10], [0, 1])
  }

  const first = items[0].y
  const indicatorY = first + indicatorPos * rowH

  const act = activeIndex(frame)

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: L.chrome.h,
        width: L.sidebar.w,
        bottom: 0,
        background: T.surface,
        borderRight: `1px solid ${T.border}`,
      }}
    >
      {/* Logo / wordmark */}
      <div style={{ padding: '18px 18px 10px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 6,
            background: `linear-gradient(135deg, ${T.amber}, ${T.brand})`,
          }}
        />
        <span style={{ fontSize: 14, fontWeight: 700, color: T.ink }}>GooseJobs</span>
      </div>

      {/* Sliding active indicator pill */}
      <div
        style={{
          position: 'absolute',
          left: 10,
          width: L.sidebar.w - 20,
          height: rowH - 6,
          top: indicatorY - L.sidebar.y - (rowH - 6) / 2,
          background: T.amberSoft,
          border: `1px solid ${T.amberGlow}`,
          borderRadius: 10,
        }}
      />
      {/* Left accent bar */}
      <div
        style={{
          position: 'absolute',
          left: 10,
          width: 3,
          height: 22,
          top: indicatorY - L.sidebar.y - 11,
          background: T.brand,
          borderRadius: 2,
        }}
      />

      {/* Nav rows */}
      {items.map((it, i) => {
        const Icon = ICONS[it.icon as keyof typeof ICONS]
        const isActive = i === act
        const top = it.y - L.sidebar.y - rowH / 2
        return (
          <div
            key={it.label}
            style={{
              position: 'absolute',
              left: 10,
              width: L.sidebar.w - 20,
              height: rowH,
              top,
              display: 'flex',
              alignItems: 'center',
              gap: 11,
              padding: '0 14px',
            }}
          >
            <Icon size={17} color={isActive ? T.brand : T.stone} strokeWidth={2} />
            <span style={{ fontSize: 13.5, fontWeight: isActive ? 600 : 500, color: isActive ? T.ink : T.stone }}>
              {it.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
