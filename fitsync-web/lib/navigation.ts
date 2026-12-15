import type { ComponentType } from "react"
import {
  Activity,
  Apple,
  BookOpen,
  Bot,
  CreditCard,
  LayoutDashboard,
  MessageSquareWarning,
  Moon,
  Settings,
  TrendingUp,
  UserCheck,
  Users,
  type LucideProps,
} from "lucide-react"

import { BarbellIcon } from "@/components/icons/barbell-icon"

// Sidebar menus per role (SRS 3.1). Only the Member menu exists so far; Coach
// and Gym Staff menus are added here when their screens are built.

export type NavItem = {
  label: string
  href: string
  icon: ComponentType<LucideProps>
}

export type NavGroup = {
  label: string
  items: NavItem[]
}

export const memberNav: NavGroup[] = [
  {
    label: "Train",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Workouts", href: "/workouts", icon: BarbellIcon },
      { label: "Exercise Library", href: "/exercises", icon: BookOpen },
    ],
  },
  {
    label: "Track",
    items: [
      { label: "Nutrition", href: "/nutrition", icon: Apple },
      { label: "Sleep", href: "/sleep", icon: Moon },
      { label: "Activity", href: "/activity", icon: Activity },
      { label: "Progress", href: "/progress", icon: TrendingUp },
    ],
  },
  {
    label: "Connect",
    items: [
      { label: "Coach", href: "/my-coach", icon: UserCheck },
      { label: "AI Assistant", href: "/assistant", icon: Bot },
      { label: "Community", href: "/community", icon: Users },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "Membership", href: "/membership", icon: CreditCard },
      { label: "Feedback & complaints", href: "/support", icon: MessageSquareWarning },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
]

export type NavRole = "member"

/** Coach and staff menus are added here when their screens are built. */
export const navByRole: Record<NavRole, NavGroup[]> = { member: memberNav }

/** A nav item is active on its own page and on every page below it (/progress/body → Progress). */
export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
