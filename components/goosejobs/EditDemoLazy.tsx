"use client";

import dynamic from "next/dynamic";

// Remotion runs in the browser only; keep the box while it loads (no layout shift).
export const EditDemoLazy = dynamic(() => import("./EditDemoPlayer").then((m) => m.EditDemoPlayer), {
  ssr: false,
  loading: () => <div className="aspect-[1280/800] w-full bg-[#fbf9f4] max-md:aspect-[720/1200]" />,
});
