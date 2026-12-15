/**
 * The round goose badge: winking when idle, quacking on hover.
 * Both pictures sit in the same box (the quack one on top, transparent), so swapping them never
 * moves anything. Pure CSS (goosejobs-hero.css): it quacks when the badge itself is hovered, or
 * when an ancestor with the `gj-quack` class is hovered or holds keyboard focus (a link, a form).
 * `honkLoop` makes it quack on its own in time with the hero's 7 s "honk!" bubble.
 * Art: public/goose/goose-head-{idle,quack}.webp (256px, cut from the AI badges in Downloads).
 * The Remotion demos still draw the old public/goose-head.png inside their own ring.
 */
export function GooseHead({
  className = "",
  size,
  priority = false,
  honkLoop = false,
}: {
  className?: string;
  /** px; omit and size it with className instead (e.g. responsive `size-14 sm:size-[72px]`) */
  size?: number;
  priority?: boolean;
  honkLoop?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={`gj-goose relative inline-block shrink-0 ${honkLoop ? "gj-goose-honkloop" : ""} ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <img
        src="/goose/goose-head-idle.webp"
        alt=""
        width={256}
        height={256}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        className="gj-goose-idle block size-full"
      />
      <img
        src="/goose/goose-head-quack.webp"
        alt=""
        width={256}
        height={256}
        decoding="async"
        className="gj-goose-quack absolute inset-0 block size-full"
      />
    </span>
  );
}
