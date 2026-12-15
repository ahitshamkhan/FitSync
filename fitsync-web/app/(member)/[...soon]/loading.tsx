import { CardSkeleton, PageSkeleton } from "@/components/ui/page-skeleton"

export default function Loading() {
  return (
    <PageSkeleton label="Loading…">
      <CardSkeleton className="h-[360px]" />
    </PageSkeleton>
  )
}
