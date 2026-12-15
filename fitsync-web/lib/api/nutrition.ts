import { USE_MOCKS, apiGet, apiSend, fromMock } from "@/lib/api/http"
import { mockFor, type PreviewState } from "@/lib/api/preview"
import * as mock from "@/lib/mock/nutrition"
import type { FoodEntry, NutritionPageData } from "@/lib/types/nutrition"

export function getNutrition(state?: PreviewState): Promise<NutritionPageData> {
  return USE_MOCKS
    ? mockFor(state, mock.nutritionPage, { empty: mock.nutritionPageEmpty, over: mock.nutritionPageOver })
    : apiGet("/nutrition/today")
}

export type FoodInput = Omit<FoodEntry, "id" | "eatenAt">

/** The server sets the id and the time. */
export function addFood(input: FoodInput): Promise<FoodEntry> {
  return USE_MOCKS
    ? fromMock({ ...input, id: crypto.randomUUID(), eatenAt: mockNow() })
    : apiSend("/food-logs", "POST", input)
}

export function updateFood(entry: FoodEntry): Promise<FoodEntry> {
  return USE_MOCKS ? fromMock(entry) : apiSend(`/food-logs/${entry.id}`, "PUT", entry)
}

export function deleteFood(id: string): Promise<void> {
  return USE_MOCKS ? fromMock(undefined) : apiSend(`/food-logs/${id}`, "DELETE")
}

/** SDS 2.3: POST adds one glass, DELETE removes one (never below 0). Returns today's total. */
export function changeWater(current: number, change: 1 | -1): Promise<number> {
  return USE_MOCKS
    ? fromMock(Math.max(0, current + change))
    : apiSend("/water-logs/today", change === 1 ? "POST" : "DELETE")
}

/** The current clock time on the mock's "today". */
function mockNow() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${mock.nutritionPage.today}T${pad(now.getHours())}:${pad(now.getMinutes())}:00Z`
}
