import Link from "next/link"
import {
  ArrowRight,
  Droplet,
  HeartPulse,
  MapPin,
  Plus,
  Search,
  Users,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const donorBadges = [
  { label: "AR", className: "bg-rose-500" },
  { label: "SN", className: "bg-red-600" },
  { label: "MK", className: "bg-orange-500" },
]

export function Banner() {
  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-24 size-[26rem] rounded-full bg-red-500/10 blur-3xl" />
        <div className="absolute top-1/4 -right-32 size-[24rem] rounded-full bg-rose-500/10 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/30 to-transparent" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:px-8 lg:py-24">
        <div className="relative z-10 flex flex-col items-start">
          <Badge
            variant="secondary"
            className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-red-600 dark:text-red-300"
          >
            <HeartPulse className="size-3.5" />
            Every drop counts
          </Badge>

          <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Donate blood.{" "}
            <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
              Give someone a tomorrow.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            BloodCare connects donors with people who need blood urgently.
            Whether you are ready to donate or searching for a match, you are
            one click away from saving a life.
          </p>

          <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 rounded-full bg-gradient-to-r from-rose-600 to-red-600 px-6 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 hover:shadow-red-500/30"
              )}
            >
              <HeartPulse className="size-4" />
              Join as a donor
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/search"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-12 rounded-full border-border/70 bg-background/70 px-6 text-sm font-semibold backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-red-500/30 hover:bg-red-500/5"
              )}
            >
              <Search className="size-4 text-red-500" />
              Search Donors
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <MapPin className="size-4 text-red-500" />
              64 districts
            </span>
            <span className="flex items-center gap-2">
              <Users className="size-4 text-red-500" />
              497 upazilas
            </span>
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-500" />
              Free to join
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="absolute -top-10 -right-10 size-56 rounded-full bg-red-500/20 blur-3xl" />
          <div className="absolute -bottom-10 -left-8 size-48 rounded-full bg-rose-400/20 blur-3xl" />

          <div className="relative overflow-hidden rounded-[2rem] border border-border/60 bg-card/75 p-5 shadow-2xl shadow-red-950/10 backdrop-blur-xl sm:p-7">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-red-500/10 to-transparent" />

            <div className="relative flex items-center justify-between gap-3">
              <Badge
                variant="secondary"
                className="rounded-full border border-red-500/15 bg-red-500/10 text-red-600 dark:text-red-300"
              >
                <span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />
                Live donor network
              </Badge>
              <span className="text-xs font-medium text-muted-foreground">
                24/7 ready
              </span>
            </div>

            <div className="relative mt-8 flex justify-center">
              <div className="relative flex size-44 items-center justify-center">
                <div className="absolute inset-0 rounded-full border border-red-500/15" />
                <div className="absolute inset-4 rounded-full border border-dashed border-red-500/25" />
                <div className="absolute inset-8 rounded-full bg-gradient-to-br from-rose-500 to-red-700 shadow-2xl shadow-red-600/30" />
                <div className="absolute inset-8 rounded-full ring-1 ring-white/20 ring-inset" />
                <Droplet
                  className="relative size-14 fill-white/20 text-white drop-shadow"
                  strokeWidth={1.5}
                />
              </div>
            </div>

            <div className="relative mt-8 grid grid-cols-4 gap-2">
              {bloodGroups.map((group) => (
                <span
                  key={group}
                  className="flex h-9 items-center justify-center rounded-xl border border-border/60 bg-background/70 text-xs font-semibold text-foreground shadow-sm"
                >
                  {group}
                </span>
              ))}
            </div>

            <div className="relative mt-5 flex items-center gap-3 rounded-2xl border border-border/60 bg-background/70 p-3.5 shadow-sm">
              <div className="flex -space-x-2">
                {donorBadges.map((badge) => (
                  <span
                    key={badge.label}
                    className={cn(
                      "flex size-9 items-center justify-center rounded-full border-2 border-background text-[10px] font-bold text-white",
                      badge.className
                    )}
                  >
                    {badge.label}
                  </span>
                ))}
                <span className="flex size-9 items-center justify-center rounded-full border-2 border-background bg-muted text-muted-foreground">
                  <Plus className="size-3.5" />
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  Donors ready to help
                </p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">
                  Find a match near you in seconds
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
