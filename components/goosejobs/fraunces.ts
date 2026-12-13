import { Fraunces } from "next/font/google";

// Soft serif for landing-page headings. Shared because the full-screen tour is
// portaled to <body>, outside the landing wrapper.
export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT"],
  variable: "--font-display",
  display: "swap",
});
