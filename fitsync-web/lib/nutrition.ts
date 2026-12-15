import type { Dish, FoodEntry, FoodUnit, Nutrients } from "@/lib/types/nutrition"

// Nutrition maths shared by the Nutrition page and the dashboard.

export function totals(entries: Nutrients[]): Nutrients {
  return entries.reduce(
    (sum, e) => ({
      calories: sum.calories + e.calories,
      proteinG: sum.proteinG + e.proteinG,
      carbsG: sum.carbsG + e.carbsG,
      fatG: sum.fatG + e.fatG,
    }),
    { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
  )
}

/** Scales a dish to the amount eaten (UC-12 step 4). */
export function nutrientsFor(dish: Dish, value: number, unit: FoodUnit): Nutrients {
  const servings = unit === "g" ? value / dish.servingGrams : value
  return {
    calories: Math.round(dish.calories * servings),
    proteinG: Math.round(dish.proteinG * servings),
    carbsG: Math.round(dish.carbsG * servings),
    fatG: Math.round(dish.fatG * servings),
  }
}

/** "2 servings", "150 g", or "Custom food". */
export function amountText(entry: FoodEntry) {
  if (!entry.amount) return "Custom food"
  const { value, unit } = entry.amount
  if (unit === "g") return `${value} g`
  return `${value} ${value === 1 ? "serving" : "servings"}`
}
