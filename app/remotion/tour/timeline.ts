export type Beat = { start: number; end: number }

// 3-scene narrative: Upload+Parse → Matches → CoverLetter → loop
// 450 frames at 30fps = 15 seconds. Each scene gets enough time to be read.
const scenes = [
  { name: 'upload',      start:   0, duration:  44 },
  { name: 'parse',       start:  36, duration: 134 },   // 36–170: 4.5s to watch skills extract
  { name: 'matches',     start: 160, duration: 150 },   // 160–310: 5s to see ranked results
  { name: 'coverLetter', start: 295, duration: 130 },   // 295–425: 4.3s to watch letter write
  { name: 'loopOut',     start: 415, duration:  35 },   // 415–450: clean fade back
] as const

export const TL = Object.fromEntries(scenes.map(s => [s.name, s])) as Record<string, { start: number; duration: number }>
export const TOTAL = 450
