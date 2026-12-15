import type { Metadata } from "next"

import { CoachView } from "@/components/features/coach/coach-view"
import { getCoachPage } from "@/lib/api/my-coach"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "My coach · FitSync" }

// Designs: Member-Coach; ?state=empty shows a member without a coach.
export default async function MyCoachPage({ searchParams }: PageProps<"/my-coach">) {
  const data = await getCoachPage(await getPreviewState(searchParams))
  return <CoachView data={data} />
}
