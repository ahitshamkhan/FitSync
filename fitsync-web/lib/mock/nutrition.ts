import { MOCK_TODAY, daysAgo } from "@/lib/mock/clock"
import { dailyTargets } from "@/lib/mock/user"
import type { Dish, FoodEntry, NutritionPageData } from "@/lib/types/nutrition"

const dishes: Dish[] = [
  { id: "chicken-biryani", name: "Chicken Biryani", servingGrams: 300, calories: 520, proteinG: 34, carbsG: 62, fatG: 16 },
  { id: "omelette-toast", name: "Omelette with Toast", servingGrams: 180, calories: 320, proteinG: 20, carbsG: 28, fatG: 14 },
  { id: "banana-shake", name: "Banana Shake", servingGrams: 300, calories: 210, proteinG: 9, carbsG: 34, fatG: 4 },
  { id: "raita", name: "Raita", servingGrams: 100, calories: 70, proteinG: 4, carbsG: 6, fatG: 3 },
  { id: "apple", name: "Apple", servingGrams: 180, calories: 95, proteinG: 0, carbsG: 25, fatG: 0 },
  { id: "whey-protein", name: "Whey Protein Shake", servingGrams: 250, calories: 120, proteinG: 25, carbsG: 3, fatG: 1 },
  { id: "grilled-chicken", name: "Grilled Chicken Breast", servingGrams: 150, calories: 250, proteinG: 46, carbsG: 0, fatG: 6 },
  { id: "daal-chawal", name: "Daal Chawal", servingGrams: 350, calories: 430, proteinG: 16, carbsG: 74, fatG: 8 },
  { id: "chapati", name: "Chapati", servingGrams: 50, calories: 140, proteinG: 5, carbsG: 27, fatG: 1 },
  { id: "chicken-karahi", name: "Chicken Karahi", servingGrams: 250, calories: 410, proteinG: 36, carbsG: 9, fatG: 25 },
  { id: "oats-milk", name: "Oats with Milk", servingGrams: 250, calories: 270, proteinG: 12, carbsG: 42, fatG: 6 },
  { id: "chana-chaat", name: "Chana Chaat", servingGrams: 200, calories: 230, proteinG: 11, carbsG: 38, fatG: 4 },
]

const at = (time: string) => `${MOCK_TODAY}T${time}:00Z`
const one = { value: 1, unit: "servings" } as const

// Adds up to the dashboard design: 1,450 kcal, 98 g protein, 160 g carbs, 45 g fat.
const entries: FoodEntry[] = [
  { id: "f-1", meal: "Breakfast", dishId: "omelette-toast", name: "Omelette with Toast", amount: one, eatenAt: at("07:40"), calories: 320, proteinG: 20, carbsG: 28, fatG: 14 },
  { id: "f-2", meal: "Breakfast", dishId: "banana-shake", name: "Banana Shake", amount: one, eatenAt: at("07:45"), calories: 210, proteinG: 9, carbsG: 34, fatG: 4 },
  { id: "f-3", meal: "Lunch", dishId: "chicken-biryani", name: "Chicken Biryani", amount: one, eatenAt: at("13:20"), calories: 520, proteinG: 34, carbsG: 62, fatG: 16 },
  { id: "f-4", meal: "Lunch", dishId: "raita", name: "Raita", amount: one, eatenAt: at("13:20"), calories: 70, proteinG: 4, carbsG: 6, fatG: 3 },
  { id: "f-5", meal: "Snack", dishId: "apple", name: "Apple", amount: one, eatenAt: at("16:30"), calories: 95, proteinG: 0, carbsG: 25, fatG: 0 },
  { id: "f-6", meal: "Snack", dishId: "whey-protein", name: "Whey Protein Shake", amount: one, eatenAt: at("17:10"), calories: 120, proteinG: 25, carbsG: 3, fatG: 1 },
  { id: "f-7", meal: "Snack", dishId: null, name: "Almonds", amount: null, eatenAt: at("17:15"), calories: 115, proteinG: 6, carbsG: 2, fatG: 7 },
]

const calories = [2080, 2310, 1950, null, 2240, 2120]

export const nutritionPage: NutritionPageData = {
  today: MOCK_TODAY,
  targets: { calories: dailyTargets.calories, waterGlasses: dailyTargets.waterGlasses },
  entries,
  glasses: 5,
  dishes,
  previousDays: calories.map((kcal, i) => ({ date: daysAgo(6 - i), calories: kcal })),
}

export const nutritionPageEmpty: NutritionPageData = {
  ...nutritionPage,
  entries: [],
  glasses: 0,
  previousDays: nutritionPage.previousDays.map((d) => ({ ...d, calories: null })),
}

/** Over the calorie target: the calories card turns amber (UC-12 4.b). */
export const nutritionPageOver: NutritionPageData = {
  ...nutritionPage,
  entries: [
    ...entries,
    { id: "f-8", meal: "Dinner", dishId: "chicken-karahi", name: "Chicken Karahi", amount: { value: 1.5, unit: "servings" }, eatenAt: at("20:30"), calories: 615, proteinG: 54, carbsG: 14, fatG: 38 },
    { id: "f-9", meal: "Dinner", dishId: "chapati", name: "Chapati", amount: { value: 2, unit: "servings" }, eatenAt: at("20:30"), calories: 280, proteinG: 10, carbsG: 54, fatG: 2 },
  ],
}
