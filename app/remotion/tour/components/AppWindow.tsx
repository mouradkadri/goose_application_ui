import React from 'react'
import { L } from '../geometry'
import { T } from '../theme'

export function AppWindow({ children }: { children: React.ReactNode }) {
  const { x, y, w, h, r } = L.window
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: r,
        background: T.raised,
        border: `1px solid ${T.borderHi}`,
        boxShadow: '0 30px 80px rgba(28,21,16,0.14), 0 6px 20px rgba(28,21,16,0.08)',
        overflow: 'hidden',
      }}
    >
      {/* Chrome bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          right: 0,
          height: L.chrome.h,
          background: T.surface,
          borderBottom: `1px solid ${T.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 18px',
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          {['rgba(190,70,50,0.6)', 'rgba(195,155,35,0.55)', 'rgba(45,138,86,0.55)'].map((bg, i) => (
            <div key={i} style={{ width: 11, height: 11, borderRadius: '50%', background: bg }} />
          ))}
        </div>
        <span style={{ fontSize: 13, color: T.stone, letterSpacing: '0.01em' }}>GooseJobs · Workspace</span>
        <div style={{ width: 60 }} />
      </div>

      {children}
    </div>
  )
}
