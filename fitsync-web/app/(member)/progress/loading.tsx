import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your progress…">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <CardSkeleton key={i} className="h-[220px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
        <CardSkeleton className="h-[372px]" />
        <CardSkeleton className="h-[372px]" lines={6} />
      </div>
      <CardSkeleton className="h-[300px]" />
    </PageSkeleton>
  )
}
