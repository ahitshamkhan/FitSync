// Sleep maths shared by the Sleep page, the dashboard and the form.

/** "22:30" -> minutes since midnight. */
export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number)
  return h * 60 + m
}

/** Minutes between bedtime and wake time, crossing midnight when needed. */
export function sleepMinutes(bedtime: string, wakeTime: string) {
  return (toMinutes(wakeTime) - toMinutes(bedtime) + 1440) % 1440
}

/** Bedtime on a scale where 00:30 comes after 23:30 (for averages and spread). */
export function bedtimeMinutes(bedtime: string) {
  const m = toMinutes(bedtime)
  return m < 720 ? m + 1440 : m
}

/** 430 -> "7 h 10 m" (big numbers) */
export function formatDuration(min: number) {
  const m = Math.round(min)
  return `${Math.floor(m / 60)} h ${m % 60} m`
}

/** 425 -> "7h 05m" (lists and chart labels) */
export function formatDurationShort(min: number) {
  const m = Math.round(min)
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`
}

export const RECOMMENDED = { from: 7, to: 9 }
