"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronsLeft, ChevronsRight, LogOut } from "lucide-react"

import { cn } from "@/lib/utils"
import { isActive, type NavGroup } from "@/lib/navigation"
import { IconButton } from "@/components/ui/icon-button"
import { Logo } from "@/components/layout/logo"

type SidebarProps = {
  nav: NavGroup[]
  collapsed?: boolean
  /** Shown on desktop only; the mobile drawer has its own close button. */
  onToggle?: () => void
  /** Called after a link is chosen (closes the mobile drawer). */
  onNavigate?: () => void
  className?: string
}

/**
 * The role sidebar from the designs: 248px with group labels, or a 76px
 * icon rail when collapsed (labels become tooltips/aria-labels).
 * The current page gets aria-current="page" and the orange pill.
 */
export function Sidebar({ nav, collapsed = false, onToggle, onNavigate, className }: SidebarProps) {
  const pathname = usePathname()

  return (
    <nav
      aria-label="Main"
      className={cn(
        "flex h-full flex-col gap-1 overflow-y-auto border-r border-sidebar-border bg-sidebar",
        collapsed ? "w-sidebar-collapsed px-3 py-5" : "w-sidebar px-4 py-5",
        className
      )}
    >
      <div
        className={cn(
          "mb-5 flex",
          collapsed ? "flex-col items-center gap-3" : "mx-1 items-center justify-between"
        )}
      >
        <Logo href="/dashboard" compact={collapsed} />
        {onToggle && (
          <IconButton
            variant="outline"
            size={collapsed ? "md" : "sm"}
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={onToggle}
          >
            {collapsed ? <ChevronsRight aria-hidden="true" /> : <ChevronsLeft aria-hidden="true" />}
          </IconButton>
        )}
      </div>

      {nav.map((group, gi) => (
        <div key={group.label}>
          {collapsed ? (
            gi > 0 && <span aria-hidden="true" className="mx-2 my-2.5 block h-px bg-border" />
          ) : (
            <p
              className={cn(
                "mx-3 mb-1.5 text-label text-subtle-foreground uppercase",
                gi === 0 ? "mt-1" : "mt-[18px]"
              )}
            >
              {group.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href)
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      "flex items-center text-sm no-underline transition-colors duration-150 hover:no-underline",
                      collapsed ? "h-11 justify-center rounded-xl" : "h-10 gap-3 rounded-full px-3",
                      active
                        ? "bg-primary/12 font-semibold text-primary"
                        : "font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Icon aria-hidden="true" size={18} className="shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}

      <div className="mt-auto pt-6">
        <Link
          href="/login"
          onClick={onNavigate}
          aria-label={collapsed ? "Log out" : undefined}
          title={collapsed ? "Log out" : undefined}
          className={cn(
            "flex items-center text-sm font-medium text-sidebar-foreground no-underline transition-colors hover:bg-sidebar-accent hover:text-foreground hover:no-underline",
            collapsed ? "h-11 justify-center rounded-xl" : "h-10 gap-3 rounded-full px-3"
          )}
        >
          <LogOut aria-hidden="true" size={18} className="shrink-0" />
          {!collapsed && <span>Log out</span>}
        </Link>
      </div>
    </nav>
  )
}
