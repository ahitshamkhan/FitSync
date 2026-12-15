import * as React from "react"

import { cn } from "@/lib/utils"

// The designs' .sk shimmer. Size and shape come from className
// (e.g. "h-4 w-1/2", "size-12 rounded-full"). Skeletons are hidden from screen
// readers: mark the loading region with aria-busy and give it one visible-to-
// screen-reader status, e.g. <span className="sr-only">Loading feedback…</span>.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "animate-shimmer rounded-md bg-linear-to-r from-muted via-border to-muted bg-size-[200%_100%] motion-reduce:animate-none",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
