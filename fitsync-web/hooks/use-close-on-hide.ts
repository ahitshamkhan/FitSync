"use client"

import { useLayoutEffect } from "react"

/**
 * With cacheComponents, Next.js keeps a page mounted (hidden) after you navigate
 * away, so an open dialog or menu would still be open when you come back.
 * Call this in the component that owns the `open` state to close it on hide:
 *   useCloseOnHide(setOpen, false)        // boolean state
 *   useCloseOnHide(setDialogDate, null)   // "which item is open" state
 * See node_modules/next/dist/docs/app/guides/preserving-ui-state.md.
 */
export function useCloseOnHide<T extends string | number | boolean | null>(set: (value: T) => void, closed: T) {
  useLayoutEffect(() => {
    return () => set(closed)
  }, [set, closed])
}
