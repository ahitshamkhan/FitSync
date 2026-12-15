import { z } from "zod"

import { numberText } from "@/lib/validation/number-text"

export const activityLogSchema = z.object({
  date: z.string().min(1, "Choose a date"),
  steps: numberText({ required: "Enter your steps", max: 100_000, maxMessage: "Steps can't be more than 100,000" }),
  activeMinutes: numberText({
    required: "Enter your active minutes",
    max: 1440,
    maxMessage: "Active minutes can't be more than 1,440",
  }),
  distanceKm: numberText({ required: "Enter the distance", max: 200, maxMessage: "Distance can't be more than 200 km" }),
})
