"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"
import { useFieldControl } from "@/components/ui/field"

// From the designs' form inputs (.inp, .f6, .f7, .fld*) and the top bar search (.srch).
// Invalid comes from aria-invalid (set by <Field error>), warning from data-warning.
const controlBase =
  "w-full min-w-0 border border-border text-foreground outline-none transition-[border-color,box-shadow] duration-150 [color-scheme:dark] placeholder:text-subtle-foreground focus:border-primary focus:ring-3 focus:ring-primary/25 disabled:cursor-not-allowed disabled:text-disabled-foreground [&[readonly]]:cursor-not-allowed [&[readonly]]:bg-secondary [&[readonly]]:text-muted-foreground data-[warning=true]:border-warning aria-invalid:border-destructive aria-invalid:focus:border-destructive aria-invalid:focus:ring-destructive/25"

const inputVariants = cva(controlBase, {
  variants: {
    variant: {
      // Forms: 48px, 12px corners.
      default: "h-12 rounded-xl bg-muted px-3.5 text-lead",
      // Search in the top bar and lists: 44px pill.
      pill: "h-11 rounded-full bg-secondary px-4 text-sm",
    },
  },
  defaultVariants: { variant: "default" },
})

/** Merges the surrounding Field's wiring into a control's props. */
function useControlProps(props: {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
  invalid?: boolean
  warning?: boolean
}) {
  const field = useFieldControl()
  const describedBy =
    [props["aria-describedby"], field?.messageId].filter(Boolean).join(" ") || undefined
  const invalid = props.invalid ?? field?.invalid ?? false
  return {
    id: props.id ?? field?.id,
    "aria-describedby": describedBy,
    "aria-invalid": props["aria-invalid"] ?? (invalid || undefined),
    "data-warning": (props.warning ?? field?.warning) || undefined,
  }
}

type InputProps = React.ComponentProps<"input"> &
  VariantProps<typeof inputVariants> & {
    /** Icon inside the left edge (decorative; give it aria-hidden). */
    startIcon?: React.ReactNode
    /** Content inside the right edge: a unit like "kg" or an <IconButton variant="ghost" size="md">. */
    endSlot?: React.ReactNode
    invalid?: boolean
    warning?: boolean
  }

function Input({
  className,
  variant = "default",
  startIcon,
  endSlot,
  invalid,
  warning,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const controlProps = useControlProps({
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    invalid,
    warning,
  })

  const input = (
    <input
      data-slot="input"
      {...controlProps}
      className={cn(
        inputVariants({ variant }),
        startIcon && (variant === "pill" ? "pl-[46px]" : "pl-11"),
        endSlot && (typeof endSlot === "string" ? "pr-16" : "pr-[52px]"),
        className
      )}
      {...props}
    />
  )

  if (!startIcon && !endSlot) return input

  return (
    <div data-slot="input-group" className="relative">
      {startIcon && (
        <span
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground [&_svg:not([class*='size-'])]:size-[18px]",
            variant === "pill" ? "left-4" : "left-3.5"
          )}
        >
          {startIcon}
        </span>
      )}
      {input}
      {endSlot && (
        <span className={cn("absolute inset-y-1 right-1 flex items-center pr-0.5 text-sm text-muted-foreground has-[button]:pr-0", typeof endSlot === "string" && "pr-2.5")}>
          {endSlot}
        </span>
      )}
    </div>
  )
}

type TextareaProps = React.ComponentProps<"textarea"> & {
  invalid?: boolean
  warning?: boolean
}

function Textarea({
  className,
  invalid,
  warning,
  id,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: TextareaProps) {
  const controlProps = useControlProps({
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    invalid,
    warning,
  })

  return (
    <textarea
      data-slot="textarea"
      {...controlProps}
      className={cn(
        controlBase,
        "min-h-[110px] resize-y rounded-xl bg-muted px-3.5 py-3 text-lead leading-[1.55]",
        className
      )}
      {...props}
    />
  )
}

export { Input, Textarea, inputVariants }
export type { InputProps, TextareaProps }
