import type { Metadata } from "next"
import { AuthFrame } from "@/components/layout/auth-shell"
import { ForgotPasswordForm } from "@/components/features/auth/password-reset-forms"

export const metadata: Metadata = { title: "Forgot password · FitSync" }

// No design yet: built in the Log in style.
export default function ForgotPasswordPage() {
  return (
    <AuthFrame image="/images/running.jpg" slide={0}>
      <ForgotPasswordForm />
    </AuthFrame>
  )
}
