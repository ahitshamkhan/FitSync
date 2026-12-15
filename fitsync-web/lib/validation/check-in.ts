import { z } from "zod"

import { numberText } from "@/lib/validation/number-text"

const WEIGHT = "Weight must be between 20 and 400 kg"
const rating = z.number("Choose a number from 1 to 5").min(1).max(5)

export const NOTE_MAX = 1000

/** Weekly check-in (UC-20). */
export const checkInSchema = z.object({
  weightKg: numberText({ required: WEIGHT, min: 20, minMessage: WEIGHT, max: 400, maxMessage: WEIGHT }),
  feeling: rating,
  energy: rating,
  note: z.string().trim().max(NOTE_MAX, "Use 1,000 characters or fewer"),
})
