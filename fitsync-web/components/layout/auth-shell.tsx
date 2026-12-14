import Image, { type StaticImageData } from "next/image"
import Link from "next/link"
import { Target, TrendingUp, Wallet } from "lucide-react"

import { cn } from "@/lib/utils"
import { Logo } from "@/components/layout/logo"
import { AuthHeaderActions } from "@/components/layout/auth-header-actions"

// Shared frame of Log in, Register, Onboarding, Forgot and Reset password:
// logo bar, a rounded frame with a photo + pitch on the left and the form on
// the right, and a copyright footer. The left panel hides on small screens.

export function AuthHeader() {
  return (
    <header className="flex items-center justify-between gap-4 px-4 py-5 sm:px-8">
      <Logo size="lg" />
      <AuthHeaderActions />
    </header>
  )
}

export function AuthFooter() {
  return (
    <footer className="px-6 pt-7 pb-8 text-center text-sm text-muted-foreground">
      © 2026{" "}
      <Link href="/" className="font-semibold text-primary">
        FitSync
      </Link>
      . All rights reserved.
    </footer>
  )
}

const FEATURES = [
  { icon: TrendingUp, title: "Track progress", text: "Log every session and see real results." },
  { icon: Target, title: "Hit daily targets", text: "Calories, water and steps in one view." },
  { icon: Wallet, title: "Pay with ease", text: "See what is paid and what is due." },
]

type AuthFrameProps = {
  image: string | StaticImageData
  /** How the photo sits in the panel (the cut-out PNG is anchored bottom-right). */
  imageClassName?: string
  /** Which carousel dot is lit (decorative, like the design). */
  slide?: 0 | 1 | 2 | 3
  children: React.ReactNode
}

export function AuthFrame({ image, imageClassName, slide = 1, children }: AuthFrameProps) {
  return (
    <main
      id="main"
      className="mx-auto mt-1 flex w-[calc(100%-2rem)] max-w-[1240px] overflow-hidden rounded-3xl border border-border bg-sunken sm:w-[calc(100%-4rem)]"
    >
      <aside className="relative hidden min-h-[720px] min-w-0 flex-1 basis-1/2 overflow-hidden bg-sidebar lg:block">
        <Image
          src={image}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 620px, 0px"
          className={cn("object-cover", imageClassName)}
        />
        {/* Darken the left side so the copy is readable, with orange/teal glows like the design. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_45%_40%_at_85%_12%,color-mix(in_oklab,var(--primary)_22%,transparent),transparent_70%),radial-gradient(ellipse_50%_40%_at_90%_95%,color-mix(in_oklab,var(--teal)_20%,transparent),transparent_70%),linear-gradient(90deg,var(--sidebar)_0%,color-mix(in_oklab,var(--sidebar)_92%,transparent)_32%,color-mix(in_oklab,var(--sidebar)_35%,transparent)_62%,color-mix(in_oklab,var(--sidebar)_15%,transparent)_100%),linear-gradient(0deg,color-mix(in_oklab,var(--sidebar)_90%,transparent)_0%,transparent_40%)]"
        />
        <div aria-hidden="true" className="absolute top-10 right-10 grid w-[300px] grid-cols-4 gap-2 opacity-60">
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="aspect-square rounded-[14px] border border-white/6" />
          ))}
        </div>
        <span aria-hidden="true" className="absolute top-[38%] right-[18%] size-[26px] rounded-full bg-teal" />

        <div className="absolute bottom-12 left-12 max-w-[360px]">
          <p className="font-heading text-[56px] leading-[0.95] font-bold text-foreground uppercase">
            Train in sync
            <br />
            <span className="text-primary">with</span> you
          </p>
          <p className="mt-4 max-w-[340px] text-base text-soft-foreground">
            Your workouts, payments and daily targets, all in one place.
          </p>
          <ul className="mt-7 flex max-w-[340px] flex-col gap-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border border-primary/35 bg-primary/8 text-primary">
                  <Icon aria-hidden="true" size={20} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-base font-bold text-foreground">{title}</span>
                  <span className="text-sm text-sidebar-foreground">{text}</span>
                </span>
              </li>
            ))}
          </ul>
          <div aria-hidden="true" className="mt-8 flex items-center gap-2">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={cn("h-2 rounded-full", i === slide ? "w-[22px] bg-primary" : "w-2 bg-disabled-foreground")}
              />
            ))}
          </div>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 basis-1/2 items-center justify-center px-5 py-10 sm:px-14 sm:py-12">
        <div className="w-full max-w-[440px]">{children}</div>
      </section>
    </main>
  )
}

/** The ringed icon above auth headings (same recipe as the page EmptyState icon). */
export function AuthIcon({ children }: { children: React.ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex size-22 items-center justify-center rounded-full border border-primary/45 bg-radial from-primary/12 to-primary/2 to-70% text-primary [&_svg]:size-9"
    >
      {children}
    </div>
  )
}
