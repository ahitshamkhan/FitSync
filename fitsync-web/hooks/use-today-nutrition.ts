"use client"

import { useSyncExternalStore } from "react"

import { changeWater } from "@/lib/api/nutrition"
import type { FoodEntry } from "@/lib/types/nutrition"

// Today's food and water, shared by the Dashboard and Nutrition pages: a glass
// added on one page shows on the other. Until something changes, each page shows
// what the server sent. In memory only, so a reload starts from the server again.

type Changes = { glasses?: number; entries?: FoodEntry[] }

const NONE: Changes = {}
let changes: Changes = NONE
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function set(next: Changes) {
  changes = { ...changes, ...next }
  listeners.forEach((l) => l())
}

export function useTodayNutrition(server: { glasses: number; entries: FoodEntry[] }) {
  const current = useSyncExternalStore(
    subscribe,
    () => changes,
    () => NONE
  )
  return { glasses: current.glasses ?? server.glasses, entries: current.entries ?? server.entries }
}

export function setTodayEntries(entries: FoodEntry[]) {
  set({ entries })
}

/** Shows the new number at once, then keeps what the server answers. */
export async function changeTodayWater(current: number, change: 1 | -1) {
  set({ glasses: Math.max(0, current + change) })
  set({ glasses: await changeWater(current, change) })
}
