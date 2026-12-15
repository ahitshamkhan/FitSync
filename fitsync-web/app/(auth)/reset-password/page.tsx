import type { Metadata } from "next"
import { AuthFrame } from "@/components/layout/auth-shell"
import { ResetPasswordForm } from "@/components/features/auth/password-reset-forms"

export const metadata: Metadata = { title: "Reset password · FitSync" }

// No design yet: built in the Log in style. Reached from the emailed link.
export default function ResetPasswordPage() {
  return (
    <AuthFrame image="/images/squat.jpg" slide={3}>
      <ResetPasswordForm />
    </AuthFrame>
  )
}
