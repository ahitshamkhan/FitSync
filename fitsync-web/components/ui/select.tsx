"use client"

import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import { Select as SelectPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { useFieldControl } from "@/components/ui/field"

// Styled like Input (48px, muted fill) with a menu like DropdownMenu.
// Works inside <Field>: it picks up the id, aria-describedby and invalid state.

type Option = { value: string; label: React.ReactNode; disabled?: boolean }

type SelectProps = Omit<React.ComponentProps<typeof SelectPrimitive.Root>, "children"> & {
  options: Option[]
  placeholder?: string
  id?: string
  invalid?: boolean
  className?: string
  "aria-label"?: string
}

function Select({ options, placeholder = "Select…", id, invalid, className, "aria-label": ariaLabel, ...props }: SelectProps) {
  const field = useFieldControl()
  const isInvalid = invalid ?? field?.invalid ?? false

  return (
    <SelectPrimitive.Root {...props}>
      <SelectPrimitive.Trigger
        id={id ?? field?.id}
        aria-label={ariaLabel}
        aria-describedby={field?.messageId}
        aria-invalid={isInvalid || undefined}
        className={cn(
          "flex h-12 w-full items-center justify-between gap-2 rounded-xl border border-border bg-muted px-3.5 text-left text-lead text-foreground outline-none transition-[border-color,box-shadow] duration-150",
          "focus:border-primary focus:ring-3 focus:ring-primary/25 aria-invalid:border-destructive data-placeholder:text-subtle-foreground disabled:cursor-not-allowed disabled:text-disabled-foreground",
          className
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon>
          <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-border bg-muted p-1.5 shadow-pop data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        >
          <SelectPrimitive.Viewport>
            {options.map((o) => (
              <SelectPrimitive.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="relative flex h-[38px] cursor-pointer items-center rounded-lg pr-8 pl-2.5 text-sm text-foreground outline-none select-none data-disabled:text-disabled-foreground data-highlighted:bg-accent-strong"
              >
                <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2.5">
                  <Check aria-hidden="true" className="size-4 text-primary" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

export { Select }
export type { SelectProps, Option as SelectOption }
