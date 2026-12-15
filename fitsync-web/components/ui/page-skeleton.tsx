import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

// Building blocks for loading.tsx files: same card grid as the real page, with
// shimmering blocks, so nothing jumps when the data arrives.

export function PageSkeleton({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <span role="status" className="sr-only">
        {label}
      </span>
      <div className="flex flex-col gap-3 pb-1">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {children}
    </div>
  )
}

export function CardSkeleton({ className, lines = 3 }: { className?: string; lines?: number }) {
  return (
    <Card className={cn("flex flex-col gap-4", className)}>
      <Skeleton className="h-5 w-40 max-w-full" />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-4", i % 2 ? "w-2/3" : "w-full")} />
      ))}
    </Card>
  )
}
