import type { Metadata } from "next"

import { ProgramsView } from "@/components/features/workouts/programs-view"
import { getPreviewState } from "@/lib/api/preview"
import { getPrograms } from "@/lib/api/workouts"

export const metadata: Metadata = { title: "Programs · FitSync" }

// Design: Member-Workouts-Programs; ?state=empty shows a member without a program.
export default async function ProgramsPage({ searchParams }: PageProps<"/workouts/programs">) {
  const data = await getPrograms(await getPreviewState(searchParams))
  return <ProgramsView data={data} />
}
