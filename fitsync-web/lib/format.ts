// Date and number formatting used across the member pages. Everything works on
// ISO strings in UTC, so the server and the browser always print the same text
// (no hydration mismatch from time zones).

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const WEEKDAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const utc = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso)

/** "14 Dec" */
export function formatDayMonth(iso: string) {
  const d = utc(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

/** "14 Dec 2026" */
export function formatDate(iso: string) {
  return `${formatDayMonth(iso)} ${utc(iso).getUTCFullYear()}`
}

/** "Mon 14" */
export function formatWeekdayShort(iso: string) {
  const d = utc(iso)
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()}`
}

/** "Mon 14 Dec" */
export function formatWeekday(iso: string) {
  return `${WEEKDAYS[utc(iso).getUTCDay()]} ${formatDayMonth(iso)}`
}

/** "Monday, 14 Dec 2026" */
export function formatLongDate(iso: string) {
  return `${WEEKDAYS_LONG[utc(iso).getUTCDay()]}, ${formatDate(iso)}`
}

/** ISO date `days` after (or before, when negative) `iso`. */
export function addDays(iso: string, days: number) {
  const d = utc(iso)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Whole days from `a` to `b`. */
export function daysBetween(a: string, b: string) {
  return Math.round((utc(b).getTime() - utc(a).getTime()) / 86_400_000)
}

/** The last `count` dates up to and including `end`, oldest first. */
export function dateRange(end: string, count: number) {
  return Array.from({ length: count }, (_, i) => addDays(end, i - count + 1))
}

/** 6820 -> "6,820" */
export function formatNumber(n: number, decimals = 0) {
  return n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

/** +1,045 / −10 (a real minus sign). */
export function formatSigned(n: number, decimals = 0) {
  return `${n < 0 ? "−" : "+"}${formatNumber(Math.abs(n), decimals)}`
}

/** "22:58" -> "10:58 PM" */
export function formatClock(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}

/** "2026-12-14T15:45:00Z" -> "3:45 PM" */
export function formatTime(iso: string) {
  return formatClock(iso.slice(11, 16))
}

export function average(values: number[]) {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0
}
