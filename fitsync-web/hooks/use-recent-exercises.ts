"use client"

import { useEffect, useSyncExternalStore } from "react"

// "Recently viewed" in the exercise library. Saved in localStorage only, as the
// design says ("Saved on this device only").

const KEY = "fitsync:recent-exercises"
const MAX = 4

type Visit = { id: string; at: number }
export type RecentExercise = { id: string; ago: string }

const NONE: RecentExercise[] = []
const listeners = new Set<() => void>()

// useSyncExternalStore needs the same array back until something changes.
let cache: RecentExercise[] | null = null

function refresh() {
  cache = null
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  cache = null // recalculate "52 minutes ago" whenever the list comes on screen
  listeners.add(listener)
  window.addEventListener("storage", refresh)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", refresh)
  }
}

function readVisits(): Visit[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(value) ? value.filter((v) => typeof v?.id === "string" && typeof v?.at === "number") : []
  } catch {
    return []
  }
}

function getSnapshot() {
  cache ??= readVisits().map((v) => ({ id: v.id, ago: timeAgo(Date.now() - v.at) }))
  return cache
}

function timeAgo(ms: number) {
  const minutes = Math.floor(ms / 60_000)
  if (minutes < 1) return "Just now"
  if (minutes < 60) return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`
  const days = Math.floor(hours / 24)
  return days === 1 ? "Yesterday" : `${days} days ago`
}

export function useRecentExercises() {
  return useSyncExternalStore(subscribe, getSnapshot, () => NONE)
}

export function clearRecentExercises() {
  localStorage.removeItem(KEY)
  refresh()
}

/** Remembers that this exercise was opened. */
export function useRecordVisit(id: string) {
  useEffect(() => {
    const visits = [{ id, at: Date.now() }, ...readVisits().filter((v) => v.id !== id)].slice(0, MAX)
    localStorage.setItem(KEY, JSON.stringify(visits))
    refresh()
  }, [id])
}
