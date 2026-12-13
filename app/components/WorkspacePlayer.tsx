'use client'

import { Player } from '@remotion/player'
import { WorkspaceAnimation, TOTAL_FRAMES, W, H } from './WorkspaceAnimation'

export default function WorkspacePlayer() {
  return (
    <div
      className="w-full rounded-xl border border-line-strong shadow-2xl overflow-hidden"
      style={{ aspectRatio: `${W} / ${H}` }}
    >
      <Player
        component={WorkspaceAnimation}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        compositionWidth={W}
        compositionHeight={H}
        style={{ width: '100%', height: '100%', display: 'block' }}
        loop
        autoPlay
        controls={false}
        clickToPlay={false}
        spaceKeyToPlayOrPause={false}
        acknowledgeRemotionLicense
      />
    </div>
  )
}
