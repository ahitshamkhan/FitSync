import { z } from "zod"

import { numberText } from "@/lib/validation/number-text"

/** A dish from the catalogue: which one, and how much. */
export const dishFoodSchema = z.object({
  dishId: z.string().min(1, "Choose a dish"),
  quantity: numberText({
    required: "Enter the quantity",
    min: 0.1,
    minMessage: "Enter more than 0",
    max: 5000,
    maxMessage: "That's too much for one entry",
  }),
  unit: z.enum(["servings", "g"]),
})

const grams = (name: string) =>
  numberText({
    required: `Enter the ${name}`,
    max: 1000,
    maxMessage: "Enter 1,000 g or less",
  })

/** UC-12 3.a: custom food, non-negative numbers. */
export const customFoodSchema = z.object({
  name: z.string().trim().min(1, "Enter a name").max(80, "Use 80 characters or fewer"),
  calories: numberText({ required: "Enter the calories", max: 10_000, maxMessage: "Enter 10,000 kcal or less" }),
  proteinG: grams("protein"),
  carbsG: grams("carbs"),
  fatG: grams("fat"),
})
