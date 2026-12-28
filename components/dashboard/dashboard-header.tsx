"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House } from "lucide-react"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { buttonVariants } from "@/components/ui/button"
import { getDashboardPageTitle } from "@/components/dashboard/dashboard-sidebar"
import { cn } from "@/lib/utils"

export function DashboardHeader() {
  const pathname = usePathname()
  const title = getDashboardPageTitle(pathname)

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border/60 bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
      <SidebarTrigger className="-ml-1 rounded-lg" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Dashboard
        </p>
        <h1 className="truncate text-sm font-semibold tracking-tight sm:text-base">
          {title}
        </h1>
      </div>
      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "h-9 rounded-full px-3 text-xs font-semibold"
        )}
      >
        <House className="size-4 text-red-500" />
        <span className="hidden sm:inline">Back to Homepage</span>
        <span className="sm:hidden">Home</span>
      </Link>
    </header>
  )
}
