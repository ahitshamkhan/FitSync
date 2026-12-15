import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading the assistant…">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <CardSkeleton className="hidden h-[720px] lg:flex" lines={6} />
        <CardSkeleton className="h-[720px]" />
      </div>
    </PageSkeleton>
  )
}
