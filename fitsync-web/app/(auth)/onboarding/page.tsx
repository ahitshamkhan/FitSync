import type { Metadata } from "next"
import { AuthFrame } from "@/components/layout/auth-shell"
import { OnboardingForm } from "@/components/features/auth/onboarding-form"

export const metadata: Metadata = { title: "Daily targets · FitSync" }

// Design: Auth-Onboarding (+ States: default, low-calorie warning, empty error).
// Step 2 of sign-up; uses the auth frame (no sidebar).
export default function OnboardingPage() {
  return (
    <AuthFrame image="/images/hydration.jpg" slide={2}>
      <OnboardingForm />
    </AuthFrame>
  )
}
