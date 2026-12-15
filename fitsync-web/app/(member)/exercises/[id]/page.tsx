import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ExerciseDetailView } from "@/components/features/exercises/exercise-detail-view"
import { getExercise, getExerciseLibrary } from "@/lib/api/exercises"

export async function generateStaticParams() {
  return (await getExerciseLibrary()).exercises.map((e) => ({ id: e.id }))
}

export async function generateMetadata({ params }: PageProps<"/exercises/[id]">): Promise<Metadata> {
  const exercise = await getExercise((await params).id)
  return { title: `${exercise?.name ?? "Exercise not found"} · FitSync` }
}

// Design: Member-Exercise-Detail.
export default async function ExercisePage({ params }: PageProps<"/exercises/[id]">) {
  const { id } = await params
  const [exercise, library] = await Promise.all([getExercise(id), getExerciseLibrary()])
  if (!exercise) notFound()
  return <ExerciseDetailView key={id} exercise={exercise} todayExerciseIds={library.todayExerciseIds} />
}
