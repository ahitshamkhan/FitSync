import type { Metadata } from "next"

import { ExerciseLibraryView } from "@/components/features/exercises/exercise-library-view"
import { getExerciseLibrary } from "@/lib/api/exercises"
import { getPreviewState } from "@/lib/api/preview"

export const metadata: Metadata = { title: "Exercise library · FitSync" }

// Designs: Member-Exercises, -States. The top bar search opens /exercises?q=…
export default async function ExercisesPage({ searchParams }: PageProps<"/exercises">) {
  const { q } = await searchParams
  const query = typeof q === "string" ? q : ""
  const data = await getExerciseLibrary(await getPreviewState(searchParams))
  // key: a new top bar search starts the page again with that text.
  return <ExerciseLibraryView key={query} data={data} query={query} />
}
