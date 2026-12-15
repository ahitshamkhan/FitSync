import type { Metadata } from "next"

import { WorkoutPlanView } from "@/components/features/workouts/workout-plan-view"
import { getPreviewState } from "@/lib/api/preview"
import { getWorkoutPlan } from "@/lib/api/workouts"

export const metadata: Metadata = { title: "Workouts · FitSync" }

// Designs: Member-Workouts, -Empty (?state=empty), -States (?state=started, ?state=no-coach).
export default async function WorkoutsPage({ searchParams }: PageProps<"/workouts">) {
  const data = await getWorkoutPlan(await getPreviewState(searchParams))
  return <WorkoutPlanView data={data} />
}
