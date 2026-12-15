import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your sleep…">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,470fr)_minmax(0,641fr)]">
        <CardSkeleton className="h-[420px]" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <CardSkeleton key={i} lines={2} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,622fr)_minmax(0,490fr)]">
        <CardSkeleton className="h-[440px]" />
        <CardSkeleton className="h-[440px]" lines={8} />
      </div>
    </PageSkeleton>
  )
}
