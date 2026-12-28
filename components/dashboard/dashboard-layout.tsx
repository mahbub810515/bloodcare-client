"use client"

import { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Droplet, Loader2 } from "lucide-react"

import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { useSession } from "@/lib/auth-client"
import type { BloodGroup, UserRole, UserStatus } from "@/lib/constants"
import type { User } from "@/lib/types"

function isRouteAllowed(pathname: string, role: UserRole) {
  const isEdit = pathname.startsWith("/dashboard/donation-requests/") && pathname.endsWith("/edit")

  if (pathname.startsWith("/dashboard/all-users")) return role === "admin"
  if (pathname.startsWith("/dashboard/all-blood-donation-request")) {
    return role === "admin" || role === "volunteer"
  }
  if (pathname.startsWith("/dashboard/create-donation-request")) {
    return role === "donor"
  }
  if (pathname.startsWith("/dashboard/my-donation-requests")) {
    return role === "donor"
  }
  if (isEdit) return role === "donor" || role === "admin"
  if (pathname.startsWith("/dashboard/donation-requests/") && role === "donor") {
    return true
  }
  return true
}

function FullScreenLoader() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-muted/30 px-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-red-700 text-white shadow-lg shadow-red-500/25">
        <Droplet className="size-6 fill-white/25" />
      </span>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        Loading your dashboard...
      </div>
    </div>
  )
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { data: session, isPending } = useSession()
  const router = useRouter()
  const pathname = usePathname()

  const role = (session?.user?.role as UserRole | undefined) ?? "donor"
  const forbidden = Boolean(session?.user) && !isRouteAllowed(pathname, role)

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace("/login")
    }
  }, [isPending, session, router])

  useEffect(() => {
    if (forbidden) {
      router.replace("/dashboard")
    }
  }, [forbidden, router])

  if (isPending || !session?.user || forbidden) {
    return <FullScreenLoader />
  }

  const user: User = {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    image: session.user.image ?? null,
    role,
    status: ((session.user as { status?: string }).status as UserStatus) ?? "active",
    bloodGroup: (session.user.bloodGroup as BloodGroup) ?? "A+",
    district: (session.user as { district?: string }).district ?? "",
    upazila: (session.user as { upazila?: string }).upazila ?? "",
    createdAt: session.user.createdAt ? String(session.user.createdAt) : null,
    updatedAt: session.user.updatedAt ? String(session.user.updatedAt) : null,
  }

  return (
    <SidebarProvider>
      <DashboardSidebar user={user} />
      <SidebarInset className="min-w-0">
        <DashboardHeader />
        <main className="flex-1 bg-muted/20 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </SidebarInset>
    </SidebarProvider>
  )
}
