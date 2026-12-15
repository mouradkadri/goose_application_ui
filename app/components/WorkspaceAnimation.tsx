'use client'

import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

const C = {
  paper:   '#f9f4ec',
  paper2:  '#f2ece0',
  card:    '#fffdf8',
  ink:     '#1c1510',
  stone:   '#8a7a6a',
  brand:   '#c47726',
  amber:   '#e8933a',
  line:    '#e2dace',
  lineHi:  '#d0c8ba',
}

const JOBS = [
  { title: 'Frontend Engineer',  company: 'Linear', loc: 'Remote',       score: 94 },
  { title: 'Full Stack Dev',     company: 'Vercel',  loc: 'Remote',       score: 88 },
  { title: 'React Developer',    company: 'Loom',    loc: 'SF · Hybrid',  score: 76 },
  { title: 'Software Engineer',  company: 'Notion',  loc: 'NYC · Hybrid', score: 61 },
]

// Composition size
export const W = 560
export const H = 420

export const TOTAL_FRAMES = 155
const SCAN_START  = 30
const SCAN_END    = 72
const RES_START   = 76
const JOB_STAGGER = 13

// Proven OS-style arrow cursor
function ArrowCursor({ pointer = false }: { pointer?: boolean }) {
  return (
    <svg
      width={pointer ? 18 : 16}
      height={pointer ? 22 : 20}
      viewBox="0 0 11 18"
      style={{
        display: 'block',
        filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.55))',
        transform: pointer ? 'rotate(40deg)' : 'none',
      }}
    >
      {/* Classic arrow: tip at 0,0 — left side goes straight down,
          right side diagonals up from bottom-right back to tip */}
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

function clamp(frame: number, keys: number[], values: number[]) {
  return interpolate(frame, keys, values, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
}

export function WorkspaceAnimation() {
  const frame = useCurrentFrame()
  const { fps }  = useVideoConfig()

  // ── Resume card ───────────────────────────────────────────────────────────
  const resumeSp = spring({ frame, fps, config: { damping: 80, stiffness: 180 }, durationInFrames: 28 })
  const resumeOut = clamp(frame, [SCAN_START - 2, SCAN_START + 7], [1, 0])
  const resumeOpacity = Math.min(resumeSp, resumeOut)
  const resumeY = interpolate(resumeSp, [0, 1], [-26, 0])

  // ── Scan ──────────────────────────────────────────────────────────────────
  const scanOpacity = clamp(frame, [SCAN_START, SCAN_START + 8, SCAN_END - 6, SCAN_END], [0, 1, 1, 0])
  const scanLineTop = interpolate((frame - SCAN_START) % 26, [0, 13, 26], [4, 92, 4])
  const dotPhase = Math.floor((frame - SCAN_START) / 7) % 4
  const scanText =
    frame < SCAN_START + 14 ? 'Found 23 skills' :
    frame < SCAN_START + 30 ? 'Searching 20+ boards' :
    'Ranking 847 listings…'

  // ── Results ───────────────────────────────────────────────────────────────
  const headerOpacity = clamp(frame, [RES_START, RES_START + 10], [0, 1])
  const ctaStart = RES_START + JOB_STAGGER * JOBS.length + 10
  const ctaOpacity = clamp(frame, [ctaStart, ctaStart + 12], [0, 1])

  // ── Cursor path (all positions in 560×420 composition pixels) ─────────────
  //  Phase 0 (0–30):   enters top-right, glides to resume card, clicks
  //  Phase 1 (30–72):  retreats to corner, fades dim (AI is working)
  //  Phase 2 (72–130): comes back, scrolls down job list
  //  Phase 3 (130–155): rests on "Generate cover letter →" in footer
  const cx = clamp(frame,
    [  0,  12,  22,  24,  28,  48,  68,  72,  88, 104, 118, 132, 142, 155],
    [455, 362, 312, 312, 322, 362, 455, 455, 338, 338, 338, 338, 438, 438],
  )
  const cy = clamp(frame,
    [  0,  12,  22,  24,  28,  48,  68,  72,  88, 104, 118, 132, 142, 155],
    [ 52, 152, 195, 195, 186, 128,  54,  54,  96, 115, 180, 250, 398, 398],
  )
  const cursorOpacity = clamp(frame,
    [0, 8, SCAN_START, SCAN_START + 8, SCAN_END - 6, SCAN_END, SCAN_END + 8],
    [0, 1,           1,          0.22,         0.22,       0.22,          1],
  )
  // Brief click shrink
  const clicking = (frame >= 22 && frame <= 25) || (frame >= 104 && frame <= 107)
  const clickScale = clicking ? 0.78 : 1
  const isPointer = frame >= 140

  // Card row top positions inside content area (toolbar 42px + header 32px = 74px offset)
  // Each card ≈ 66px
  const cardTops = JOBS.map((_, i) => 74 + i * 66)

  return (
    <AbsoluteFill style={{
      background: C.card,
      fontFamily: "'IBM Plex Sans', system-ui, sans-serif",
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
    }}>

      {/* Chrome bar */}
      <div style={{
        height: 42, flexShrink: 0,
        borderBottom: `1px solid ${C.lineHi}`,
        background: C.paper2,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px',
      }}>
        <div style={{ display: 'flex', gap: 6 }}>
          {['rgba(190,70,50,0.65)', 'rgba(195,155,35,0.55)', 'rgba(45,155,75,0.55)'].map((bg, i) => (
            <div key={i} style={{ width: 10, height: 10, borderRadius: '50%', background: bg }} />
          ))}
        </div>
        <span style={{ fontSize: 12, color: C.stone, letterSpacing: '0.01em' }}>GooseJobs · Workspace</span>
        <div style={{ width: 56 }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>

        {/* Phase 0 — resume drops in */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          opacity: resumeOpacity, transform: `translateY(${resumeY}px)`, pointerEvents: 'none',
        }}>
          <div style={{
            width: 170, padding: 16,
            background: C.paper, border: `1px solid ${C.lineHi}`, borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.10)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 13 }}>
              <div style={{ width: 26, height: 32, borderRadius: 4, background: C.amber, opacity: 0.9, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: C.ink }}>resume.pdf</div>
                <div style={{ fontSize: 11, color: C.stone, marginTop: 2 }}>142 KB</div>
              </div>
            </div>
            {[82, 68, 90, 54].map((w, i) => (
              <div key={i} style={{ height: 6, background: C.line, borderRadius: 3, width: `${w}%`, marginBottom: i < 3 ? 7 : 0 }} />
            ))}
          </div>
          <p style={{ marginTop: 13, fontSize: 12, color: C.stone, letterSpacing: '0.01em' }}>Parsing resume…</p>
        </div>

        {/* Phase 1 — scan */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 20, opacity: scanOpacity, pointerEvents: 'none',
        }}>
          <div style={{
            width: 210, height: 126,
            background: C.paper, border: `1px solid ${C.line}`, borderRadius: 8,
            position: 'relative', overflow: 'hidden', padding: 16,
          }}>
            {[75, 55, 88, 62, 72].map((w, i) => (
              <div key={i} style={{ height: 6, background: C.line, borderRadius: 3, width: `${w}%`, marginBottom: 8 }} />
            ))}
            <div style={{
              position: 'absolute', left: 0, right: 0, height: 2,
              background: `linear-gradient(90deg, transparent, ${C.amber} 40%, ${C.amber} 60%, transparent)`,
              top: `${scanLineTop}%`, opacity: 0.85,
            }} />
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 14, fontWeight: 600, color: C.ink, margin: '0 0 11px' }}>Analyzing resume</p>
            <div style={{ display: 'flex', gap: 6, justifyContent: 'center', marginBottom: 11 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: C.amber, opacity: dotPhase > i ? 1 : 0.2 }} />
              ))}
            </div>
            <p style={{ fontSize: 12, color: C.stone, margin: 0, letterSpacing: '0.01em' }}>{scanText}</p>
          </div>
        </div>

        {/* Phase 2 — results */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 16px 8px', borderBottom: `1px solid ${C.line}`, opacity: headerOpacity }}>
            <span style={{ fontSize: 12, color: C.stone }}>47 matches · ranked by resume fit</span>
          </div>

          {JOBS.map((job, i) => {
            const jStart = RES_START + i * JOB_STAGGER
            const jSp = spring({ frame: frame - jStart, fps, config: { damping: 90, stiffness: 250, mass: 0.4 }, durationInFrames: 20 })
            const jY  = interpolate(jSp, [0, 1], [20, 0])
            const jOp = clamp(frame, [jStart, jStart + 9], [0, 1])
            const barW = clamp(frame, [jStart + 5, jStart + 23], [0, job.score])

            const cursorNear = frame >= jStart + 8 && cy >= cardTops[i] - 20 && cy <= cardTops[i] + 54
            const bg = i === 0 ? 'rgba(232,147,58,0.07)' : cursorNear ? 'rgba(232,147,58,0.045)' : 'transparent'

            return (
              <div key={job.title} style={{
                display: 'flex', gap: 12, padding: '10px 16px',
                borderBottom: `1px solid ${C.line}`,
                background: bg,
                opacity: jOp,
                transform: `translateY(${jY}px)`,
              }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 6,
                  background: C.paper2, border: `1px solid ${C.line}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: C.stone }}>{job.company[0]}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: C.ink }}>{job.title}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: C.brand, flexShrink: 0, marginLeft: 8 }}>{job.score}</span>
                  </div>
                  <p style={{ fontSize: 11, color: C.stone, margin: '3px 0 0' }}>{job.company} · {job.loc}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                    <div style={{ flex: 1, height: 4, borderRadius: 2, background: C.line }}>
                      <div style={{ height: '100%', borderRadius: 2, background: `linear-gradient(90deg, ${C.amber}, ${C.brand})`, width: `${barW}%` }} />
                    </div>
                    <span style={{ fontSize: 10, color: C.stone, flexShrink: 0 }}>
                      {job.score >= 85 ? 'Strong fit' : 'Good fit'}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        height: 42, flexShrink: 0,
        borderTop: `1px solid ${C.lineHi}`,
        background: C.paper2,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 16px',
      }}>
        <span style={{ fontSize: 11, color: C.stone }}>4 of 47 matches</span>
        <span style={{
          fontSize: 11, fontWeight: 600, color: C.brand, opacity: ctaOpacity,
          textShadow: frame >= 140 ? `0 0 10px rgba(196,119,38,0.45)` : 'none',
        }}>
          Generate cover letter →
        </span>
      </div>

      {/* Cursor */}
      <div style={{
        position: 'absolute',
        left: cx, top: cy,
        opacity: cursorOpacity,
        transform: `scale(${clickScale})`,
        transformOrigin: '0 0',
        pointerEvents: 'none',
        zIndex: 999,
      }}>
        <ArrowCursor pointer={isPointer} />
      </div>

    </AbsoluteFill>
  )
}
