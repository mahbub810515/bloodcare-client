"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ClipboardList,
  Droplet,
  HeartHandshake,
  House,
  LayoutDashboard,
  Loader2,
  LogOut,
  PlusCircle,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { clearAuthToken } from "@/lib/auth-token"
import { signOut } from "@/lib/auth-client"
import type { UserRole } from "@/lib/constants"
import { getInitials } from "@/lib/format"
import type { User } from "@/lib/types"

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export const dashboardNavByRole: Record<UserRole, NavItem[]> = {
  donor: [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard },
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      icon: ClipboardList,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Donation Request",
      icon: PlusCircle,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard },
    { href: "/dashboard/all-users", label: "All Users", icon: UsersRound },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      icon: HeartHandshake,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
  volunteer: [
    { href: "/dashboard", label: "Dashboard Home", icon: LayoutDashboard },
    {
      href: "/dashboard/all-blood-donation-request",
      label: "All Blood Donation Requests",
      icon: HeartHandshake,
    },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound },
  ],
}

export function getDashboardPageTitle(pathname: string) {
  if (pathname === "/dashboard") return "Dashboard"
  if (pathname === "/dashboard/profile") return "Profile"
  if (pathname === "/dashboard/create-donation-request") {
    return "Create Donation Request"
  }
  if (pathname === "/dashboard/my-donation-requests") {
    return "My Donation Requests"
  }
  if (pathname === "/dashboard/all-users") return "All Users"
  if (pathname === "/dashboard/all-blood-donation-request") {
    return "All Blood Donation Requests"
  }
  if (pathname.startsWith("/dashboard/donation-requests/")) {
    return pathname.endsWith("/edit")
      ? "Edit Donation Request"
      : "Donation Request Details"
  }
  return "Dashboard"
}

export function isNavActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ user }: { user: User }) {
  const pathname = usePathname()
  const router = useRouter()
  const { setOpenMobile } = useSidebar()
  const [signingOut, setSigningOut] = useState(false)
  const navItems = dashboardNavByRole[user.role] ?? dashboardNavByRole.donor

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      clearAuthToken()
      setSigningOut(false)
      setOpenMobile(false)
      router.replace("/")
      router.refresh()
    }
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-border/60">
      <SidebarHeader className="border-b border-border/60 px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            onClick={() => setOpenMobile(false)}
            className="flex min-w-0 items-center gap-2.5"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-red-700 text-white shadow-lg shadow-red-500/25">
              <Droplet className="size-5 fill-white/25" strokeWidth={2.25} />
            </span>
            <span className="flex min-w-0 flex-col leading-none group-data-[collapsible=icon]:hidden">
              <span className="text-base font-bold tracking-tight">
                Blood<span className="text-red-500">Care</span>
              </span>
              <span className="mt-1 text-[10px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Donor Dashboard
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setOpenMobile(false)}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
          >
            <X className="size-4" />
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-2 pt-3">
          <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/40 p-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-1.5">
            <Avatar className="size-10 ring-2 ring-red-500/20 ring-offset-2 ring-offset-sidebar">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 font-semibold text-white">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge
                  variant="secondary"
                  className="rounded-full capitalize"
                >
                  {user.role}
                </Badge>
                {user.status === "blocked" ? (
                  <Badge variant="destructive" className="rounded-full">
                    Blocked
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>
        </SidebarGroup>

        <SidebarGroup className="px-2">
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navItems.map((item) => {
                const active = isNavActive(pathname, item.href)
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      render={
                        <Link
                          href={item.href}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      isActive={active}
                      tooltip={item.label}
                      className="h-10 rounded-xl px-2.5 data-active:bg-red-500/10 data-active:text-red-600 dark:data-active:text-red-300"
                    >
                      <item.icon
                        className={active ? "text-red-500" : undefined}
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border/60 p-2">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/" onClick={() => setOpenMobile(false)} />}
              tooltip="Back to Homepage"
              className="h-10 rounded-xl px-2.5"
            >
              <House />
              <span>Back to Homepage</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Logout"
              disabled={signingOut}
              onClick={handleSignOut}
              className="h-10 rounded-xl px-2.5 text-red-600 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400"
            >
              {signingOut ? (
                <Loader2 className="animate-spin" />
              ) : (
                <LogOut />
              )}
              <span>{signingOut ? "Logging out..." : "Logout"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
