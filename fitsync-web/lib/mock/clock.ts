// Mock data is pinned to one "today" so dates in the designs ("Mon 14 Dec",
// "December 100K steps") match, and so pages stay prerenderable: Cache
// Components treats Date.now() during rendering as request-time data.
export const MOCK_TODAY = "2026-12-14"

/** ISO date `days` before MOCK_TODAY. */
export function daysAgo(days: number) {
  const d = new Date(`${MOCK_TODAY}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}
