import type { Metadata } from "next"

import { ProgressView } from "@/components/features/progress/progress-view"
import { getPreviewState } from "@/lib/api/preview"
import { getProgress } from "@/lib/api/progress"

export const metadata: Metadata = { title: "Progress · FitSync" }

// Designs: Member-Progress; ?state=empty shows a new member.
export default async function ProgressPage({ searchParams }: PageProps<"/progress">) {
  const data = await getProgress(await getPreviewState(searchParams))
  return <ProgressView data={data} />
}
