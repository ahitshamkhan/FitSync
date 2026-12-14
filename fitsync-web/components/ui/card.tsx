import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// The designs' card: 24px corners, dark gradient, 1px border, soft shadow.
// Used about 290 times across the member screens.
const cardVariants = cva(
  "relative min-w-0 rounded-3xl border border-border bg-linear-to-b from-card to-card-end text-card-foreground shadow-card",
  {
    variants: {
      padding: {
        default: "p-6",
        // For cards whose content runs to the edges: images, tables, lists.
        none: "overflow-hidden p-0",
      },
    },
    defaultVariants: { padding: "default" },
  }
)

type CardProps = React.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    /** Render as the child element, e.g. <section aria-label="…"> or a link. */
    asChild?: boolean
  }

function Card({ className, padding, asChild = false, ...props }: CardProps) {
  const Comp = asChild ? Slot.Root : "div"
  return <Comp data-slot="card" className={cn(cardVariants({ padding, className }))} {...props} />
}

/** Title block on the left, optional action (button, link, menu) on the right. */
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("flex items-start justify-between gap-4", className)}
      {...props}
    />
  )
}

type CardTitleProps = React.ComponentProps<"h2"> & {
  /** Render as the child element when the heading level should not be h2. */
  asChild?: boolean
}

function CardTitle({ className, asChild = false, ...props }: CardTitleProps) {
  const Comp = asChild ? Slot.Root : "h2"
  return (
    <Comp
      data-slot="card-title"
      className={cn(
        "font-heading text-xl leading-[1.1] font-bold tracking-[0.02em] uppercase",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-description"
      className={cn("mt-1 text-meta text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardTitle, CardDescription, CardAction, cardVariants }
export type { CardProps }
