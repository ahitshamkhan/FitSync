"use client"

import { X } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import type { NavGroup } from "@/lib/navigation"
import { useCloseOnHide } from "@/hooks/use-close-on-hide"
import { IconButton } from "@/components/ui/icon-button"
import { Sidebar } from "@/components/layout/sidebar"

type MobileNavProps = {
  nav: NavGroup[]
  open: boolean
  onOpenChange: (open: boolean) => void
  onNavigate: () => void
}

/** The sidebar as a left drawer on small screens (Radix Dialog: focus trap, Escape, scroll lock). */
export function MobileNav({ nav, open, onOpenChange, onNavigate }: MobileNavProps) {
  useCloseOnHide(onOpenChange, false)

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-overlay data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 lg:hidden" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left lg:hidden"
        >
          <DialogPrimitive.Title className="sr-only">Menu</DialogPrimitive.Title>
          <Sidebar nav={nav} onNavigate={onNavigate} className="max-w-[85vw]" />
          <DialogPrimitive.Close asChild>
            <IconButton label="Close menu" variant="surface" size="md" className="absolute top-5 -right-12">
              <X aria-hidden="true" />
            </IconButton>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}
