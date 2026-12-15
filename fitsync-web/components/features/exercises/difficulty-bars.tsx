import { cn } from "@/lib/utils"
import type { Difficulty } from "@/lib/types/exercises"

const LEVEL: Record<Difficulty, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 }

/** The three little bars next to a difficulty label. Decorative: the label is always shown too. */
export function DifficultyBars({ level, className }: { level: Difficulty; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-flex h-4 items-end gap-[3px]", className)}>
      {["h-1/2", "h-3/4", "h-full"].map((height, i) => (
        <span
          key={height}
          className={cn("w-[5px] rounded-xs", height, i < LEVEL[level] ? "bg-primary" : "bg-border-strong")}
        />
      ))}
    </span>
  )
}
