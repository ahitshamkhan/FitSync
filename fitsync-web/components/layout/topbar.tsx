"use client"

import { Suspense, use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, ChevronDown, CreditCard, LogOut, Menu, Moon, PanelLeft, Search, Settings } from "lucide-react"

import type { CurrentUser, Notification } from "@/lib/types/user"
import { Avatar } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { IconButton } from "@/components/ui/icon-button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"

type TopbarProps = {
  userPromise: Promise<CurrentUser>
  notificationsPromise: Promise<Notification[]>
  onToggleSidebar: () => void
  onOpenMobileNav: () => void
}

const ROLE_LABEL: Record<CurrentUser["role"], string> = {
  Member: "Member",
  Coach: "Coach",
  GymStaff: "Gym staff",
  Owner: "Owner",
}

/** 72px bar: sidebar toggle, search, theme, notifications, account menu. */
export function Topbar({ userPromise, notificationsPromise, onToggleSidebar, onOpenMobileNav }: TopbarProps) {
  const router = useRouter()
  const [query, setQuery] = useState("")

  return (
    <header className="sticky top-0 z-30 flex h-topbar shrink-0 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur sm:gap-4 sm:px-8">
      {/* Desktop collapses the sidebar; mobile opens the drawer. */}
      <IconButton label="Toggle sidebar" onClick={onToggleSidebar} className="hidden lg:inline-flex">
        <PanelLeft aria-hidden="true" />
      </IconButton>
      <IconButton label="Open menu" onClick={onOpenMobileNav} className="lg:hidden">
        <Menu aria-hidden="true" />
      </IconButton>

      <form
        role="search"
        className="hidden min-w-0 flex-[0_1_420px] sm:block"
        onSubmit={(e) => {
          e.preventDefault()
          const q = query.trim()
          router.push(q ? `/exercises?q=${encodeURIComponent(q)}` : "/exercises")
        }}
      >
        <label htmlFor="app-search" className="sr-only">
          Search
        </label>
        <Input
          id="app-search"
          variant="pill"
          type="search"
          placeholder="Search exercises, foods…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          startIcon={<Search aria-hidden="true" />}
        />
      </form>

      <div className="ml-auto flex items-center gap-2.5">
        <IconButton label="Search" asChild className="sm:hidden">
          <Link href="/exercises">
            <Search aria-hidden="true" />
          </Link>
        </IconButton>
        <IconButton
          label="Switch to light theme"
          className="hidden sm:inline-flex"
          onClick={() => toast("Light theme is not available yet", "info")}
        >
          <Moon aria-hidden="true" />
        </IconButton>
        <Suspense
          fallback={
            <IconButton label="Notifications" disabled>
              <Bell aria-hidden="true" />
            </IconButton>
          }
        >
          <NotificationsMenu notificationsPromise={notificationsPromise} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-11 w-11 rounded-full sm:w-44" />}>
          <AccountMenu userPromise={userPromise} />
        </Suspense>
      </div>
    </header>
  )
}

function NotificationsMenu({ notificationsPromise }: { notificationsPromise: Promise<Notification[]> }) {
  const notifications = use(notificationsPromise)
  const unread = notifications.filter((n) => !n.read).length

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton label={unread ? `Notifications, ${unread} unread` : "Notifications"} dot={unread > 0}>
          <Bell aria-hidden="true" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        {notifications.map((n) => (
          <DropdownMenuItem key={n.id} asChild className="h-auto items-start py-2.5">
            <Link href={n.href} className="no-underline hover:no-underline">
              <span
                aria-hidden="true"
                className={n.read ? "mt-1.5 size-2 shrink-0" : "mt-1.5 size-2 shrink-0 rounded-full bg-primary"}
              />
              <span className="flex flex-col gap-0.5">
                <span className="font-semibold text-foreground">
                  {n.title}
                  {!n.read && <span className="sr-only"> (unread)</span>}
                </span>
                <span className="text-xs font-normal text-muted-foreground">{n.body}</span>
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AccountMenu({ userPromise }: { userPromise: Promise<CurrentUser> }) {
  const user = use(userPromise)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Account menu, ${user.fullName}`}
          className="flex h-11 items-center gap-2.5 rounded-full border border-border bg-secondary py-0 pr-1 pl-1 text-foreground transition-colors hover:border-border-strong hover:bg-accent sm:pr-3"
        >
          <Avatar name={user.fullName} src={user.photoUrl} size="sm" />
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-sm font-semibold">{user.fullName}</span>
            <span className="text-xs text-muted-foreground">{ROLE_LABEL[user.role]}</span>
          </span>
          <ChevronDown aria-hidden="true" className="hidden size-4 text-muted-foreground sm:block" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-52">
        <DropdownMenuItem asChild>
          <Link href="/settings" className="no-underline hover:no-underline">
            <Settings aria-hidden="true" /> Profile &amp; settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/membership" className="no-underline hover:no-underline">
            <CreditCard aria-hidden="true" /> Membership
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild destructive>
          <Link href="/login" className="no-underline hover:no-underline">
            <LogOut aria-hidden="true" /> Log out
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
