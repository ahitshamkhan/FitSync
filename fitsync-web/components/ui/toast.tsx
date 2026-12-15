"use client"

import * as React from "react"
import { CircleAlert, CircleCheck, Info } from "lucide-react"
import { Toast as ToastPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// Short confirmation after an action ("Activity saved", "You joined …").
// Call `toast("Saved")` from any client component; <Toaster /> in the root
// layout renders them. Radix Toast announces each one politely to screen
// readers, pauses on hover/focus and can be swiped or closed with Escape (F8 focuses).
// Design: #1F1F23 box, 14px corners, teal check, below the top bar on the right.

type ToastTone = "success" | "error" | "info"
type ToastItem = { id: number; message: string; tone: ToastTone }

// A tiny external store so toast() works without a React context provider.
let items: ToastItem[] = []
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function toast(message: string, tone: ToastTone = "success") {
  items = [...items, { id: nextId++, message, tone }]
  emit()
}

function dismiss(id: number) {
  items = items.filter((t) => t.id !== id)
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

const EMPTY: ToastItem[] = []

const icons = {
  success: <CircleCheck aria-hidden="true" className="size-5 text-teal" />,
  error: <CircleAlert aria-hidden="true" className="size-5 text-destructive-text" />,
  info: <Info aria-hidden="true" className="size-5 text-muted-foreground" />,
}

function Toaster() {
  const list = React.useSyncExternalStore(subscribe, () => items, () => EMPTY)

  return (
    <ToastPrimitive.Provider swipeDirection="right" duration={2600}>
      {list.map((t) => (
        <ToastPrimitive.Root
          key={t.id}
          type={t.tone === "error" ? "foreground" : "background"}
          onOpenChange={(open) => !open && dismiss(t.id)}
          className={cn(
            "flex items-center gap-3 rounded-[14px] border border-border bg-muted px-[18px] py-3.5 text-sm font-semibold text-foreground shadow-pop",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right-4",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
            "data-[swipe=move]:translate-x-(--radix-toast-swipe-move-x) data-[swipe=end]:animate-out data-[swipe=end]:slide-out-to-right-full"
          )}
        >
          {icons[t.tone]}
          <ToastPrimitive.Description>{t.message}</ToastPrimitive.Description>
        </ToastPrimitive.Root>
      ))}
      <ToastPrimitive.Viewport className="fixed top-[88px] right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 outline-none sm:right-8" />
    </ToastPrimitive.Provider>
  )
}

export { Toaster, toast }
export type { ToastTone }
