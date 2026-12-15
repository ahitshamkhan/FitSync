import { fromMock } from "@/lib/api/http"

// Preview switch for the designed page states while there is no backend:
//   /activity?state=empty    the "new member" version
//   /activity?state=error    the request fails, so error.tsx shows
//   /activity?state=loading  the request hangs, so loading.tsx stays on screen
// Pages pass the value through; the real API ignores it.

export type PreviewState = string | undefined

type SearchParams = Promise<Record<string, string | string[] | undefined>>

export async function getPreviewState(searchParams: SearchParams): Promise<PreviewState> {
  const { state } = await searchParams
  return Array.isArray(state) ? state[0] : state
}

/** Picks the mock for a state; unknown states get the normal data. */
export async function mockFor<T>(state: PreviewState, normal: T, variants: Record<string, T> = {}): Promise<T> {
  if (state === "error") throw new Error("Preview: the request failed")
  if (state === "loading") await new Promise((resolve) => setTimeout(resolve, 60_000))
  return fromMock(state && Object.hasOwn(variants, state) ? variants[state] : normal)
}
