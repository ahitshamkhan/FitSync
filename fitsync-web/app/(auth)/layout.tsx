import { AuthFooter, AuthHeader } from "@/components/layout/auth-shell"

// Log in, Register, Onboarding, Forgot and Reset password share this frame.
// Each page renders <AuthFrame image=…> because the photo differs per page.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-background bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,color-mix(in_oklab,var(--primary)_8%,transparent),transparent_70%),linear-gradient(rgb(255_255_255/0.025)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255/0.025)_1px,transparent_1px)] bg-size-[auto,120px_120px,120px_120px]">
      <AuthHeader />
      {children}
      <AuthFooter />
    </div>
  )
}
