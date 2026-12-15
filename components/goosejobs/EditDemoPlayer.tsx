"use client";

import { EDIT, EditDemo, type EditLayout } from "@/app/remotion/goosejobs/EditDemo";
import { LoopPlayer } from "./LoopPlayer";

export function EditDemoPlayer({ layout }: { layout: EditLayout }) {
  const size = EDIT[layout];
  return <LoopPlayer component={EditDemo} inputProps={{ layout }} width={size.w} height={size.h} frames={EDIT.frames} fps={EDIT.fps} still={EDIT.still} />;
}
