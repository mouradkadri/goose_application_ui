"use client";

import dynamic from "next/dynamic";

// Remotion runs in the browser only; keep the same box while it loads (no layout shift).
export const UploadDemoLazy = dynamic(() => import("./UploadDemoPlayer").then((m) => m.UploadDemoPlayer), {
  ssr: false,
  loading: () => <div className="aspect-[5/4] w-full bg-[#222a3b]" />,
});
