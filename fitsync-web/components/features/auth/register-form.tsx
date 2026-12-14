"use client"

import { useId } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm, useWatch } from "react-hook-form"
import { CircleAlert, Mail, UserRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { toast } from "@/components/ui/toast"
import { register as registerAccount } from "@/lib/api/auth"
import { registerSchema, type RegisterValues } from "@/lib/validation/auth"
import { zodResolver } from "@/lib/validation/zod-resolver"
import { AuthHeading, Checkbox, PasswordInput, PasswordRules } from "./auth-controls"

const GENDER_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "PreferNotToSay", label: "Prefer not to say" },
] as const

export function RegisterForm() {
  const router = useRouter()
  const ids = useId()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      dateOfBirth: "",
      gender: "Female" as RegisterValues["gender"],
      acceptTerms: false,
    },
  })
  const password = useWatch({ control, name: "password" })

  async function onSubmit(values: RegisterValues) {
    const result = await registerAccount(values)
    if (!result.ok) {
      setError(
        "email",
        {
          type: "email-taken",
          message: "This email is already registered.",
        },
        { shouldFocus: true }
      )
      return
    }
    toast("Account created. Let's set your daily targets.")
    router.push("/onboarding")
  }

  const emailTaken = errors.email?.type === "email-taken"

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col">
      <AuthHeading eyebrow="Members only" title="Create your account" description="It takes less than a minute." />

      <div className="mt-7 flex flex-col gap-1.5">
        <Field label="Full name" error={errors.fullName?.message}>
          <Input autoComplete="name" placeholder="e.g. Sara Khan" startIcon={<UserRound />} {...register("fullName")} />
        </Field>

        <Field
          label="Email"
          error={
            emailTaken ? (
              <span>
                This email is already registered.{" "}
                <Link href="/login" className="font-semibold text-primary underline-offset-2 hover:underline">
                  Log in instead?
                </Link>
              </span>
            ) : (
              errors.email?.message
            )
          }
        >
          <Input type="email" autoComplete="email" placeholder="you@example.com" startIcon={<Mail />} {...register("email")} />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <PasswordInput
            autoComplete="new-password"
            placeholder="Create a password"
            aria-describedby={`${ids}-rules`}
            {...register("password")}
          />
          <PasswordRules id={`${ids}-rules`} value={password} />
        </Field>

        <Field label="Date of birth" error={errors.dateOfBirth?.message}>
          <Input type="date" autoComplete="bday" {...register("dateOfBirth")} />
        </Field>

        <div>
          <p id={`${ids}-gender`} className="mb-2 text-sm font-semibold">
            Gender
          </p>
          <Controller
            control={control}
            name="gender"
            render={({ field }) => (
              <SegmentedControl
                label="Gender"
                options={[...GENDER_OPTIONS]}
                value={field.value}
                onValueChange={field.onChange}
                className="grid w-full grid-cols-[1fr_1fr_1.5fr] bg-muted p-1 [&>button]:h-10 [&>button]:text-sm"
              />
            )}
          />
          <div className="mt-1.5 min-h-5 text-meta text-destructive" role={errors.gender ? "alert" : undefined}>
            {errors.gender?.message}
          </div>
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-sm">
            <Checkbox
              aria-invalid={errors.acceptTerms ? true : undefined}
              aria-describedby={errors.acceptTerms ? `${ids}-terms` : undefined}
              {...register("acceptTerms")}
            />
            <span>
              I accept the{" "}
              <Link href="/#terms" className="font-semibold text-primary hover:text-link-hover">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link href="/#privacy" className="font-semibold text-primary hover:text-link-hover">
                Privacy Policy
              </Link>
            </span>
          </label>
          <div className="mt-1.5 min-h-5 text-meta">
            {errors.acceptTerms && (
              <span id={`${ids}-terms`} role="alert" className="flex items-center gap-1.5 text-destructive">
                <CircleAlert aria-hidden="true" className="size-4" />
                {errors.acceptTerms.message}
              </span>
            )}
          </div>
        </div>
      </div>

      <Button type="submit" size="lg" className="mt-4 w-full" loading={isSubmitting}>
        Create account
      </Button>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary hover:text-link-hover">
          Log in
        </Link>
      </p>
    </form>
  )
}
