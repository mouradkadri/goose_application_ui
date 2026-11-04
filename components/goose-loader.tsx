import Image from "next/image"
import { cn } from "@/lib/utils"

interface GooseLoaderProps {
  /**
   * "page"  — full viewport, light bg-paper
   * "cover" — full viewport, dark leather cover-screen bg
   * "panel" — flex-centered in its container (no background)
   */
  variant?: "page" | "cover" | "panel"
  /** Primary line of text below the goose */
  message?: string
  /** Smaller sub-line */
  sub?: string
  className?: string
}

export function GooseLoader({
  variant = "panel",
  message,
  sub,
  className,
}: GooseLoaderProps) {
  const isCover = variant === "cover"

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4",
        variant === "page"  && "h-screen bg-paper",
        variant === "cover" && "h-screen bg-leather",
        variant === "panel" && "flex-1 min-h-[200px]",
        className,
      )}
    >
      <div className={cn(
        "rounded-md overflow-hidden p-1.5",
        isCover
          ? "border border-leather-line bg-leather-panel"
          : "border border-brand-100 bg-brand-50/50",
      )}>
        <Image
          src="/goose.gif"
          alt=""
          width={48}
          height={48}
          priority
          unoptimized
        />
      </div>
      {(message || sub) && (
        <div className="text-center space-y-0.5">
          {message && (
            <p className={cn(
              "text-[14px] font-semibold tracking-tight",
              isCover ? "text-leather-ink-soft" : "text-ink-soft",
            )}>
              {message}
            </p>
          )}
          {sub && (
            <p className={cn(
              "text-[12px]",
              isCover ? "text-leather-ink-faint" : "text-stone",
            )}>
              {sub}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
