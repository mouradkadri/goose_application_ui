const WAVE = "M0 40C120 20 240 60 360 40S600 20 720 40 960 60 1080 40 1320 20 1440 40V80H0Z";

/**
 * Wave seam into the next section, filled with that section's colour. Used exactly twice on the
 * landing page: above the navy match-score section and above the sage final CTA.
 */
export function SectionEdge({ color, className = "" }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden
      className={`block w-full h-8 md:h-14 -mb-px ${className}`} style={{ color }}>
      <path d={WAVE} fill="currentColor" />
    </svg>
  );
}
