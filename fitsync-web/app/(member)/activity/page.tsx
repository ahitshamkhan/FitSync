import type { Metadata } from "next"

import { ActivityView } from "@/components/features/activity/activity-view"
import { getActivity } from "@/lib/api/activity"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "Activity · FitSync" }

// Designs: Member-Activity, -Empty (?state=empty), -Dialog (log / edit / errors).
export default async function ActivityPage({ searchParams }: PageProps<"/activity">) {
  const data = await getActivity(await getPreviewState(searchParams))
  return <ActivityView data={data} />
}
