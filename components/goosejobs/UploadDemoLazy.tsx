"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useNearViewport } from "./useDeferredLoad";

const Placeholder = () => <div className="aspect-[5/4] w-full bg-[#222a3b]" />;

// Remotion runs in the browser only; keep the same box while it loads (no layout shift).
const UploadDemoPlayer = dynamic(() => import("./UploadDemoPlayer").then((m) => m.UploadDemoPlayer), {
  ssr: false,
  loading: Placeholder,
});

/** This section is far down the page: load the player only when the visitor scrolls near it. */
export function UploadDemoLazy() {
  const box = useRef<HTMLDivElement>(null);
  // ~1.5 phone screens ahead, so the player is mounted and measured before it scrolls into view
  const near = useNearViewport(box, "1200px");
  return <div ref={box}>{near ? <UploadDemoPlayer /> : <Placeholder />}</div>;
}
