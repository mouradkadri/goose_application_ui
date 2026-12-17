/**
 * A round goose portrait. While `working`, a thin ring turns around it: the one moving thing on
 * screens where the person is waiting (sign-in callback, first search).
 */
export function GooseWorking({ src, working = false, size = 112 }: { src: string; working?: boolean; size?: number }) {
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className="size-full rounded-full border-2 border-gj-ink bg-gj-teal object-cover object-top"
      />
      {working && (
        <svg aria-hidden viewBox="0 0 100 100" className="gj-orbit absolute -inset-[9px] size-[calc(100%+18px)]">
          <circle cx="50" cy="50" r="48" fill="none" stroke="#c9d3cf" strokeWidth="2" />
          <circle cx="50" cy="50" r="48" fill="none" stroke="var(--color-gj-ink)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="60 242" />
        </svg>
      )}
    </div>
  )
}
