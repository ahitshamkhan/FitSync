import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your workouts…">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <CardSkeleton className="h-[440px]" />
        <CardSkeleton lines={6} className="h-[440px]" />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <CardSkeleton lines={6} />
        <CardSkeleton lines={6} />
        <CardSkeleton lines={6} />
      </div>
    </PageSkeleton>
  )
}
