"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  ChevronDown,
  ClipboardList,
  Droplet,
  HandHeart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Search,
  UserPlus,
} from "lucide-react"

import { clearAuthToken } from "@/lib/auth-token"
import { signOut, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

const publicLinks = [
  { href: "/search", label: "Search Donors", icon: Search },
  {
    href: "/donation-requests",
    label: "Donation Requests",
    icon: ClipboardList,
  },
]

const memberLinks = [
  { href: "/search", label: "Search Donors", icon: Search },
  {
    href: "/donation-requests",
    label: "Donation Requests",
    icon: ClipboardList,
  },
  { href: "/funding", label: "Funding", icon: HandHeart },
]

const primaryCta =
  "h-10 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-5 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 hover:shadow-red-500/30 focus-visible:ring-red-500/30"

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}

function getInitials(name?: string | null) {
  if (!name) return "BC"

  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "BC"

  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

function BrandLogo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className="group flex shrink-0 items-center gap-2.5 outline-none"
    >
      <span className="relative flex size-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 via-red-500 to-red-700 text-white shadow-lg ring-1 shadow-red-500/25 ring-white/20 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6">
        <Droplet className="size-5 fill-white/25" strokeWidth={2.25} />
        <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full border-2 border-background bg-emerald-400" />
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight">
          Blood
          <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
            Care
          </span>
        </span>
        <span className="mt-1 hidden text-[10px] font-medium tracking-[0.2em] text-muted-foreground uppercase sm:block">
          Donate · Save lives
        </span>
      </span>
    </Link>
  )
}

function UserAvatar({
  name,
  image,
  size = "default",
}: {
  name?: string | null
  image?: string | null
  size?: "default" | "lg"
}) {
  return (
    <Avatar
      size={size}
      className="ring-2 ring-red-500/30 ring-offset-2 ring-offset-background"
    >
      {image ? <AvatarImage src={image} alt={name ?? "User avatar"} /> : null}
      <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 font-semibold text-white">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

function DesktopNavLink({
  href,
  label,
  icon: Icon,
  active,
}: (typeof memberLinks)[number] & { active: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200",
        active
          ? "bg-background text-foreground shadow-sm ring-1 ring-border/60"
          : "text-muted-foreground hover:bg-background/70 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-4", active && "text-red-500")} />
      {label}
    </Link>
  )
}

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  const user = session?.user
  const role = user?.role ?? "donor"
  const links = user ? memberLinks : publicLinks

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      clearAuthToken()
      setSigningOut(false)
      setMobileOpen(false)
      router.replace("/")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-background/75 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-px bg-gradient-to-r from-transparent via-red-500/40 to-transparent" />
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-20 h-40 w-2/3 -translate-x-1/2 rounded-full bg-red-500/10 blur-3xl" />

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        <BrandLogo />

        <div className="hidden items-center gap-1 rounded-full border border-border/50 bg-muted/40 p-1 backdrop-blur-sm md:flex">
          {links.map((link) => (
            <DesktopNavLink
              key={link.href}
              {...link}
              active={isActive(pathname, link.href)}
            />
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {isPending ? (
            <div
              aria-hidden
              className="h-10 w-28 animate-pulse rounded-full bg-muted"
            />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="group/trigger flex cursor-pointer items-center gap-2 rounded-full border border-border/60 bg-background/80 py-1 pr-2.5 pl-1 shadow-sm transition-all outline-none hover:border-red-500/30 hover:shadow-md focus-visible:ring-3 focus-visible:ring-red-500/20 data-popup-open:border-red-500/40 data-popup-open:ring-3 data-popup-open:ring-red-500/15">
                <UserAvatar name={user.name} image={user.image} />
                <span className="hidden max-w-28 truncate text-sm font-medium lg:block">
                  {user.name}
                </span>
                <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[popup-open]/trigger:rotate-180" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                sideOffset={8}
                className="w-64! rounded-2xl p-1.5 shadow-xl ring-border/60"
              >
                <div className="flex flex-col gap-1 px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                  <Badge
                    variant="secondary"
                    className="mt-1 w-fit rounded-full capitalize"
                  >
                    {role}
                  </Badge>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    render={<Link href="/dashboard" />}
                    className="cursor-pointer rounded-xl px-2.5 py-2"
                  >
                    <LayoutDashboard />
                    Dashboard
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="cursor-pointer rounded-xl px-2.5 py-2"
                >
                  <LogOut />
                  {signingOut ? "Logging out..." : "Logout"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "lg" }),
                  "h-10 rounded-full px-4 text-sm font-semibold text-foreground hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                )}
              >
                <UserPlus className="size-4" />
                Sign up
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({ size: "lg" }), primaryCta)}
              >
                <LogIn className="size-4" />
                Login
              </Link>
            </div>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon-lg"
          aria-label="Open navigation menu"
          onClick={() => setMobileOpen(true)}
          className="rounded-full md:hidden"
        >
          <Menu className="size-5" />
        </Button>
      </nav>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          className="gap-0 rounded-l-[2rem] border-l-border/60 bg-background/95 p-0 backdrop-blur-xl sm:max-w-sm"
        >
          <SheetHeader className="relative border-b border-border/60 bg-gradient-to-br from-red-500/10 via-background to-background p-5">
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <SheetDescription className="sr-only">
              Site navigation and account actions
            </SheetDescription>
            <BrandLogo onClick={() => setMobileOpen(false)} />
          </SheetHeader>

          <div className="flex flex-1 flex-col overflow-y-auto p-5">
            {isPending ? (
              <div
                aria-hidden
                className="mb-6 h-16 animate-pulse rounded-2xl bg-muted"
              />
            ) : user ? (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-border/60 bg-muted/40 p-3">
                <UserAvatar name={user.name} image={user.image} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
                <Badge
                  variant="secondary"
                  className="shrink-0 rounded-full capitalize"
                >
                  {role}
                </Badge>
              </div>
            ) : null}

            <nav className="flex flex-col gap-1.5">
              {links.map((link) => {
                const active = isActive(pathname, link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-colors",
                      active
                        ? "bg-red-500/10 text-red-600 ring-1 ring-red-500/20 dark:text-red-400"
                        : "text-foreground hover:bg-muted"
                    )}
                  >
                    <link.icon
                      className={cn(
                        "size-4",
                        active ? "text-red-500" : "text-muted-foreground"
                      )}
                    />
                    {link.label}
                    {active ? (
                      <span className="ml-auto size-1.5 rounded-full bg-red-500" />
                    ) : null}
                  </Link>
                )
              })}

              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <LayoutDashboard className="size-4 text-muted-foreground" />
                  Dashboard
                </Link>
              ) : null}
            </nav>

            <div className="mt-auto pt-8">
              {isPending ? (
                <div
                  aria-hidden
                  className="h-11 w-full animate-pulse rounded-2xl bg-muted"
                />
              ) : user ? (
                <Button
                  variant="outline"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="h-11 w-full rounded-2xl border-red-500/20 text-red-600 hover:bg-red-500/10 hover:text-red-600 dark:text-red-400"
                >
                  <LogOut className="size-4" />
                  {signingOut ? "Logging out..." : "Logout"}
                </Button>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ size: "lg" }),
                      primaryCta,
                      "h-11 w-full rounded-2xl"
                    )}
                  >
                    <LogIn className="size-4" />
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "h-11 w-full rounded-2xl border-red-500/20 text-sm font-semibold hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
                    )}
                  >
                    <UserPlus className="size-4" />
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}
