import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// From the designs' .ibtn (surface, outline), .icon-btn (ghost) and .add-btn (overlay).
const iconButtonVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center transition-colors duration-150 disabled:cursor-not-allowed disabled:text-disabled-foreground aria-disabled:pointer-events-none aria-disabled:text-disabled-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // Top bar: filled, white icon.
        surface:
          "rounded-xl border border-border bg-secondary text-foreground hover:not-disabled:border-border-strong hover:not-disabled:bg-accent",
        // Inside cards: no fill, grey icon.
        outline:
          "rounded-lg border border-border bg-transparent text-muted-foreground hover:not-disabled:border-border-strong hover:not-disabled:bg-accent hover:not-disabled:text-foreground",
        // Inside inputs (e.g. show password): no border.
        ghost:
          "rounded-lg bg-transparent text-muted-foreground hover:not-disabled:bg-accent hover:not-disabled:text-foreground",
        // On top of photos: dark glass circle.
        overlay:
          "rounded-full border border-white/20 bg-background/70 text-foreground backdrop-blur-sm hover:not-disabled:bg-background/90",
      },
      size: {
        sm: "size-9 [&_svg:not([class*='size-'])]:size-4",
        md: "size-10 [&_svg:not([class*='size-'])]:size-4",
        lg: "size-11 [&_svg:not([class*='size-'])]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "surface",
      size: "lg",
    },
  }
)

type IconButtonProps = Omit<React.ComponentProps<"button">, "aria-label"> &
  VariantProps<typeof iconButtonVariants> & {
    /** Required: an icon-only button has no visible text, so this is its accessible name. */
    label: string
    /** Small orange dot in the corner, e.g. unread notifications. */
    dot?: boolean
    asChild?: boolean
  }

function IconButton({
  className,
  variant,
  size,
  label,
  dot = false,
  asChild = false,
  type,
  children,
  ...props
}: IconButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="icon-button"
      aria-label={label}
      type={asChild ? undefined : (type ?? "button")}
      className={cn(iconButtonVariants({ variant, size, className }))}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          {dot && (
            <span
              aria-hidden="true"
              className="absolute top-2.5 right-[11px] size-2 rounded-full bg-primary ring-2 ring-secondary"
            />
          )}
        </>
      )}
    </Comp>
  )
}

export { IconButton, iconButtonVariants }
export type { IconButtonProps }
