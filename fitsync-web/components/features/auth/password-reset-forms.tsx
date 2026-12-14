"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, useWatch } from "react-hook-form"
import { ArrowLeft, KeyRound, Mail, MailCheck } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { AuthIcon } from "@/components/layout/auth-shell"
import { requestPasswordReset, resetPassword } from "@/lib/api/auth"
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type ResetPasswordValues,
} from "@/lib/validation/auth"
import { zodResolver } from "@/lib/validation/zod-resolver"
import { AuthHeading, PasswordInput, PasswordRules } from "./auth-controls"

// No design exists for these two screens (design/README "missing designs").
// They reuse the Log in layout: ringed icon, heading, fields, pill button.

function BackToLogin() {
  return (
    <Link
      href="/login"
      className="mt-7 inline-flex items-center gap-2 self-center text-sm font-semibold text-primary hover:text-link-hover"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      Back to log in
    </Link>
  )
}

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } })

  async function onSubmit(values: ForgotPasswordValues) {
    await requestPasswordReset(values.email)
    setSentTo(values.email)
    toast("Reset link sent")
  }

  if (sentTo) {
    return (
      <div className="flex flex-col text-center" role="status">
        <AuthIcon>
          <MailCheck />
        </AuthIcon>
        <div className="mt-5">
          <AuthHeading
            title="Check your email"
            description={`If an account exists for ${sentTo}, we've sent a link to reset your password. It expires in 30 minutes.`}
          />
        </div>
        <Button variant="outline" size="lg" className="mt-8 w-full" onClick={() => setSentTo(null)}>
          Use a different email
        </Button>
        <BackToLogin />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <AuthIcon>
        <KeyRound />
      </AuthIcon>
      <div className="mt-5 text-center">
        <AuthHeading title="Forgot password?" description="Enter your email and we'll send you a link to reset it." />
      </div>
      <Field label="Email" error={errors.email?.message} className="mt-7">
        <Input type="email" autoComplete="email" placeholder="you@example.com" startIcon={<Mail />} {...register("email")} />
      </Field>
      <Button type="submit" size="xl" className="mt-4 w-full" loading={isSubmitting}>
        Send reset link
      </Button>
      <BackToLogin />
    </form>
  )
}

export function ResetPasswordForm() {
  const router = useRouter()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirm: "" } })
  const password = useWatch({ control, name: "password" })

  async function onSubmit(values: ResetPasswordValues) {
    // The emailed link would carry a token (?token=…); the mock accepts any.
    await resetPassword(null, values.password)
    toast("Password updated. Log in with your new password.")
    router.push("/login")
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <AuthIcon>
        <KeyRound />
      </AuthIcon>
      <div className="mt-5 text-center">
        <AuthHeading title="Set a new password" description="Choose a password you haven't used before." />
      </div>
      <div className="mt-7 flex flex-col gap-1.5">
        <Field label="New password" error={errors.password?.message}>
          <PasswordInput autoComplete="new-password" placeholder="Create a password" aria-describedby="reset-rules" {...register("password")} />
          <PasswordRules id="reset-rules" value={password} />
        </Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          <PasswordInput autoComplete="new-password" placeholder="Repeat the password" {...register("confirm")} />
        </Field>
      </div>
      <Button type="submit" size="xl" className="mt-4 w-full" loading={isSubmitting}>
        Update password
      </Button>
      <BackToLogin />
    </form>
  )
}
