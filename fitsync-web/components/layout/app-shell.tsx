"use client"

import { useCallback, useState, useSyncExternalStore } from "react"

import { navByRole, type NavRole } from "@/lib/navigation"
import type { CurrentUser, Notification } from "@/lib/types/user"
import { Sidebar } from "@/components/layout/sidebar"
import { Topbar } from "@/components/layout/topbar"
import { MobileNav } from "@/components/layout/mobile-nav"

// Sidebar + top bar + content for every signed-in page (SDS 3.6).
// Desktop (lg+): sidebar beside the content; its collapsed state is remembered
// in localStorage. Smaller screens: the sidebar becomes a drawer opened from the
// top bar's menu button (MobileNav).

const STORAGE_KEY = "fitsync:sidebar-collapsed"
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

function setCollapsed(value: boolean) {
  localStorage.setItem(STORAGE_KEY, value ? "1" : "0")
  listeners.forEach((l) => l())
}

type AppShellProps = {
  /** Which sidebar menu to show. A name, not the menu itself: menus hold icon
   *  components, which cannot be passed from a Server Component layout. */
  role: NavRole
  userPromise: Promise<CurrentUser>
  notificationsPromise: Promise<Notification[]>
  children: React.ReactNode
}

export function AppShell({ role, userPromise, notificationsPromise, children }: AppShellProps) {
  // Server render and first paint use "expanded"; the saved choice applies right after.
  const collapsed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORAGE_KEY) === "1",
    () => false
  )
  const nav = navByRole[role]
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])

  return (
    <div className="flex min-h-dvh w-full">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      <div className="sticky top-0 hidden h-dvh shrink-0 lg:block">
        <Sidebar nav={nav} collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      </div>

      <MobileNav nav={nav} open={mobileOpen} onOpenChange={setMobileOpen} onNavigate={closeMobile} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          userPromise={userPromise}
          notificationsPromise={notificationsPromise}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main id="main" tabIndex={-1} className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-4 p-4 outline-none sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
