import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the exercise…">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <CardSkeleton className="h-[460px]" />
        <CardSkeleton lines={6} className="h-[460px]" />
      </div>
      <CardSkeleton lines={5} />
    </PageSkeleton>
  )
}
