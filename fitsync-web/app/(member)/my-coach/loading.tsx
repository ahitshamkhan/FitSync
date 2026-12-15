import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your coach…">
      <CardSkeleton className="h-[126px]" lines={2} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <CardSkeleton className="h-[640px]" lines={8} />
        <CardSkeleton className="h-[480px]" lines={8} />
      </div>
    </PageSkeleton>
  )
}
