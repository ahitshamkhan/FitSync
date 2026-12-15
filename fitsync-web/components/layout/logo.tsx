import Link from "next/link"

import { cn } from "@/lib/utils"
import { BarbellIcon } from "@/components/icons/barbell-icon"

type LogoProps = {
  href?: string
  /** Mark only (collapsed sidebar). */
  compact?: boolean
  size?: "md" | "lg"
  className?: string
}

/** Orange tile with the barbell + "FITSYNC" wordmark. */
export function Logo({ href = "/", compact = false, size = "md", className }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="FitSync home"
      className={cn("flex items-center gap-2.5 text-foreground no-underline hover:no-underline", className)}
    >
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground",
          size === "lg" ? "size-[34px]" : "size-9"
        )}
      >
        <BarbellIcon size={20} strokeWidth={2.4} />
      </span>
      {!compact && (
        <span
          className={cn(
            "font-heading font-bold tracking-[0.03em] uppercase",
            size === "lg" ? "text-[26px]" : "text-2xl"
          )}
        >
          FitSync
        </span>
      )}
    </Link>
  )
}
