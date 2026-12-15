// SDS: food_logs, water_logs, dishes (UC-12, UC-13).

export type Meal = "Breakfast" | "Lunch" | "Dinner" | "Snack"

export type Nutrients = { calories: number; proteinG: number; carbsG: number; fatG: number }

/** A dish from the gym's catalogue. Nutrients are for one serving. */
export type Dish = Nutrients & { id: string; name: string; servingGrams: number }

export type FoodUnit = "servings" | "g"

/** Nutrients are for the whole amount, copied when logging so later dish edits don't change history. */
export type FoodEntry = Nutrients & {
  id: string
  meal: Meal
  /** null = custom food */
  dishId: string | null
  name: string
  /** null for custom food */
  amount: { value: number; unit: FoodUnit } | null
  eatenAt: string // ISO datetime
}

export type NutritionTargets = { calories: number; waterGlasses: number }

export type NutritionPageData = {
  today: string
  targets: NutritionTargets
  entries: FoodEntry[]
  glasses: number
  dishes: Dish[]
  /** The six days before today; null = nothing logged. */
  previousDays: { date: string; calories: number | null }[]
}
