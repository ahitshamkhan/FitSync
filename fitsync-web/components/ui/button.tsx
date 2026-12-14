import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle } from "lucide-react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// Styles come from the design files' button classes:
// default = .btn-p, secondary = .btn-s, outline = .btn-o, ghost/link = .btn-t,
// teal = .btn-w. Disabled buttons use the designs' grey colours, not opacity.
// Hover rules use `hover:not-disabled:` so they also work when the button is
// rendered as a link (asChild), which `enabled:` would not match.
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap no-underline transition-colors duration-150 select-none disabled:cursor-not-allowed aria-disabled:pointer-events-none aria-busy:cursor-wait [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:not-disabled:bg-primary-hover disabled:bg-border disabled:text-subtle-foreground disabled:shadow-none aria-disabled:bg-border aria-disabled:text-subtle-foreground aria-disabled:shadow-none",
        secondary:
          "rounded-xl border border-border bg-muted text-foreground hover:not-disabled:border-border-strong hover:not-disabled:bg-accent-strong disabled:text-disabled-foreground aria-disabled:text-disabled-foreground",
        outline:
          "border border-border-strong bg-transparent text-foreground hover:not-disabled:border-border-hover hover:not-disabled:bg-accent disabled:border-border disabled:text-subtle-foreground aria-disabled:border-border aria-disabled:text-subtle-foreground",
        ghost:
          "bg-transparent text-foreground hover:not-disabled:bg-accent disabled:text-disabled-foreground aria-disabled:text-disabled-foreground",
        link: "bg-transparent px-1 text-primary underline-offset-4 hover:not-disabled:text-link-hover hover:not-disabled:underline disabled:text-disabled-foreground aria-disabled:text-disabled-foreground",
        destructive:
          "bg-destructive text-primary-foreground hover:not-disabled:bg-destructive-text disabled:bg-border disabled:text-subtle-foreground aria-disabled:bg-border aria-disabled:text-subtle-foreground",
        "destructive-ghost":
          "bg-transparent text-destructive-text hover:not-disabled:bg-accent disabled:text-disabled-foreground aria-disabled:text-disabled-foreground",
        teal: "border border-teal/45 bg-teal/12 text-teal-text hover:not-disabled:bg-teal/20 disabled:border-border disabled:bg-transparent disabled:text-subtle-foreground aria-disabled:border-border aria-disabled:bg-transparent aria-disabled:text-subtle-foreground",
      },
      size: {
        sm: "h-9 px-4 text-meta",
        default: "h-11 px-5 text-sm",
        lg: "h-12 px-[22px] text-lead",
        xl: "h-[52px] px-7 text-base",
        // Kept so shadcn components that ask for these sizes keep working.
        // For a standalone icon button use <IconButton>, which requires a label.
        "icon-sm": "size-9 rounded-lg",
        icon: "size-11 rounded-xl",
        "icon-lg": "size-12",
      },
    },
    compoundVariants: [
      // The orange glow only appears on large, page-level primary actions.
      { variant: "default", size: ["lg", "xl"], className: "shadow-glow" },
      { variant: "link", size: ["sm", "default", "lg", "xl"], className: "px-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a Next.js <Link>) with button styles. */
    asChild?: boolean
    /** Shows a spinner, disables the button and sets aria-busy. Not available with asChild. */
    loading?: boolean
  }

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={asChild ? undefined : disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && !asChild ? (
        <>
          <LoaderCircle aria-hidden="true" className="animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
