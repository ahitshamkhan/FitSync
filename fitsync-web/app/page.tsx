import type { Metadata } from "next"
import {
  LandingCta,
  LandingEverything,
  LandingFeatures,
  LandingFooter,
  LandingHero,
  LandingLevel,
  LandingTrainSmarter,
  LandingWorkouts,
} from "@/components/features/landing/landing-sections"

export const metadata: Metadata = {
  title: "FitSync — Train in sync with you",
  description: "Personalised workouts, progress tracking and rest-day planning that adapt to your goals and your week.",
}

// Public landing page. Design: design/member/FitSync.dc.html.
export default function LandingPage() {
  return (
    <div className="min-h-dvh scroll-smooth bg-sidebar text-foreground">
      <main id="main">
        <LandingHero />
        <LandingTrainSmarter />
        <LandingFeatures />
        <LandingWorkouts />
        <LandingEverything />
        <LandingLevel />
        <LandingCta />
      </main>
      <LandingFooter />
    </div>
  )
}
