import React from "react";

/**
 * "full"  → the 1920×1080 marketing video (backdrop, intro, captions, outro)
 * "embed" → just the browser window (1620×904) for the landing-page hero:
 *           no backdrop/intro/outro/captions, and the last seconds reset the UI
 *           so the loop (EMBED.inFrame → EMBED.outFrame) is seamless.
 */
export type Variant = "full" | "embed";
export const VariantContext = React.createContext<Variant>("full");
export const useVariant = () => React.useContext(VariantContext);
