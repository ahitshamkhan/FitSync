import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading your nutrition…">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <CardSkeleton key={i} lines={4} className="h-[340px]" />
        ))}
      </div>
    </PageSkeleton>
  )
}
