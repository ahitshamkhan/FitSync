import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/exercises"
import type { ExerciseDetail, ExerciseLibraryData } from "@/lib/types/exercises"

export function getExerciseLibrary(state?: PreviewState): Promise<ExerciseLibraryData> {
  return USE_MOCKS ? mockFor(state, mock.exerciseLibrary) : apiGet("/exercises")
}

/** null when the exercise does not exist. */
export function getExercise(id: string): Promise<ExerciseDetail | null> {
  return USE_MOCKS ? fromMock(mock.exerciseDetails.find((e) => e.id === id) ?? null) : apiGet(`/exercises/${id}`)
}

/** UC-11: adds a row to planned_exercises for today. */
export function addExerciseToToday(exerciseId: string): Promise<{ exerciseId: string }> {
  return USE_MOCKS ? fromMock({ exerciseId }) : apiSend("/workouts/today/exercises", "POST", { exerciseId })
}
