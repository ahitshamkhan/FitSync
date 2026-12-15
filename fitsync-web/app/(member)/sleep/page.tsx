import type { Metadata } from "next"

import { SleepView } from "@/components/features/sleep/sleep-view"
import { getPreviewState } from "@/lib/api/preview"
import { getSleep } from "@/lib/api/sleep"

export const metadata: Metadata = { title: "Sleep · FitSync" }

// Designs: Member-Sleep (with the Log sleep dialog), Member-Sleep-Empty (?state=empty).
export default async function SleepPage({ searchParams }: PageProps<"/sleep">) {
  const data = await getSleep(await getPreviewState(searchParams))
  return <SleepView data={data} />
}
