import type { LucideProps } from "lucide-react"

import { cn } from "@/lib/utils"

/** The barbell from the FitSync logo; also the Workouts nav icon. Same props as a Lucide icon. */
export function BarbellIcon({ size = 24, strokeWidth = 1.8, className, ...props }: LucideProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("lucide", className)}
      aria-hidden="true"
      {...props}
    >
      <path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12" />
    </svg>
  )
}
