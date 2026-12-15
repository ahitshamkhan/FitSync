import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your activity…">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <CardSkeleton key={i} lines={2} className="h-[170px]" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.62fr)_minmax(0,1fr)]">
        <CardSkeleton className="h-[420px]" />
        <CardSkeleton className="h-[420px]" />
        <CardSkeleton lines={6} />
        <CardSkeleton lines={6} />
      </div>
    </PageSkeleton>
  )
}
