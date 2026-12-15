/** Today's ISO date at the gym (Asia/Karachi). Only for real API data: mocks use MOCK_TODAY. */
export function todayInKarachi() {
  // "en-CA" prints dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date())
}
