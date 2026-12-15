import { loadFont } from "@remotion/google-fonts/Inter";

// Inter, loaded once for the whole composition.
const { fontFamily } = loadFont("normal", {
  weights: ["400", "500", "600", "700"],
  subsets: ["latin"],
});

export const FONT = `${fontFamily}, Inter, ui-sans-serif, system-ui, sans-serif`;
