"use client"

import { useSyncExternalStore } from "react"

import { addExerciseToToday } from "@/lib/api/exercises"
import { toast } from "@/components/ui/toast"
import type { ExerciseSummary } from "@/lib/types/exercises"

// Exercises the member added to today's workout (UC-11). The library, the detail
// page and My plan all read this one list, so an exercise added on one page shows
// up on the others. It lives in memory only: with the real API, the next load of
// My plan brings the planned exercises from the server.

let added: ExerciseSummary[] = []
const listeners = new Set<() => void>()
const NONE: ExerciseSummary[] = []

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAddedExercises() {
  return useSyncExternalStore(
    subscribe,
    () => added,
    () => NONE
  )
}

/** Adds an exercise and shows the result as a toast. `planned`: ids already in today's workout. */
export async function addToToday(exercise: ExerciseSummary, planned: string[]) {
  if (planned.includes(exercise.id) || added.some((e) => e.id === exercise.id)) {
    toast("Already in today's workout", "info")
    return
  }
  added = [...added, exercise]
  listeners.forEach((l) => l())
  await addExerciseToToday(exercise.id)
  toast("Added to today's workout")
}
