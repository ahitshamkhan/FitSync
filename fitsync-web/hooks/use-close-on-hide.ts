"use client"

import { useLayoutEffect } from "react"

/**
 * With cacheComponents, Next.js keeps a page mounted (hidden) after you navigate
 * away, so an open dialog or menu would still be open when you come back.
 * Call this in the component that owns the `open` state to close it on hide.
 * See node_modules/next/dist/docs/app/guides/preserving-ui-state.md.
 */
export function useCloseOnHide(setOpen: (open: boolean) => void) {
  useLayoutEffect(() => {
    return () => setOpen(false)
  }, [setOpen])
}
