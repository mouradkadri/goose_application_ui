'use client'

import dynamic from 'next/dynamic'

const WorkspacePlayer = dynamic(
  () => import('./WorkspacePlayer'),
  {
    ssr: false,
    loading: () => (
      <div
        className="w-full max-w-lg mx-auto rounded-lg border border-line-strong shadow-xl bg-card"
        style={{ aspectRatio: '480 / 360' }}
      />
    ),
  }
)

export default function AnimatedPreview() {
  return <WorkspacePlayer />
}
