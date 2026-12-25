import Link from "next/link"
import {
  ArrowRight,
  Droplet,
  HeartHandshake,
  HeartPulse,
  MapPin,
  Siren,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type Feature = {
  icon: LucideIcon
  title: string
  description: string
  cta: string
  href: string
}

const features: Feature[] = [
  {
    icon: Droplet,
    title: "Find Blood Donors",
    description: "Search for compatible blood donors using blood groups.",
    cta: "Find Donors",
    href: "/donors",
  },
  {
    icon: MapPin,
    title: "Location Based Search",
    description: "Discover potential donors based on district and upazila.",
    cta: "Explore Donors",
    href: "/donors",
  },
  {
    icon: HeartHandshake,
    title: "Become a Donor",
    description: "Join the BloodCare community and become someone's hope.",
    cta: "Join as Donor",
    href: "/register",
  },
  {
    icon: Siren,
    title: "Emergency Blood Requests",
    description:
      "Explore urgent blood requests and help people in emergencies.",
    cta: "View Requests",
    href: "/donation-requests",
  },
]

export function FeaturedSection() {
  return (
    <section className="relative overflow-hidden border-y border-red-500/5 bg-gradient-to-b from-rose-50/80 via-red-50/40 to-background py-16 sm:py-20 lg:py-24 dark:from-red-950/15 dark:via-background dark:to-background">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 right-1/4 size-[24rem] rounded-full bg-rose-300/20 blur-3xl dark:bg-rose-500/5" />
        <div className="absolute -bottom-36 left-1/4 size-[22rem] rounded-full bg-red-300/20 blur-3xl dark:bg-red-500/5" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <Badge
            variant="secondary"
            className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-red-600 uppercase dark:text-red-300"
          >
            <Sparkles className="size-3.5" />
            BLOODCARE FEATURES
          </Badge>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            Find the right donor.{" "}
            <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
              Make a difference.
            </span>
          </h2>

          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            A smarter way to connect blood donors with people who need help.
            BloodCare makes finding and helping donors easier across Bangladesh.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group relative h-full overflow-hidden rounded-3xl border border-red-500/10 bg-card/90 py-0 shadow-[0_10px_35px_-20px_rgba(15,23,42,0.25)] ring-0 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-red-500/25 hover:shadow-[0_24px_60px_-20px_rgba(225,29,72,0.28)] motion-reduce:transform-none"
            >
              <div className="pointer-events-none absolute -top-16 -right-16 size-36 rounded-full bg-red-500/0 blur-2xl transition-colors duration-300 group-hover:bg-red-500/10" />

              <CardContent className="relative flex h-full flex-col p-6">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-red-500/15 transition-all duration-300 group-hover:scale-105 group-hover:bg-red-500 group-hover:text-white dark:text-red-300 dark:group-hover:text-white">
                  <feature.icon className="size-5" strokeWidth={2} />
                </span>

                <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                  {feature.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>

                <Link
                  href={feature.href}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "sm" }),
                    "mt-6 -ml-2.5 w-fit rounded-full px-3 text-sm font-semibold text-red-600 hover:bg-red-500/10 hover:text-red-600 dark:text-red-300 dark:hover:bg-red-500/10"
                  )}
                >
                  {feature.cta}
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="relative mt-14 overflow-hidden rounded-3xl border border-red-500/20 bg-gradient-to-r from-rose-600 via-red-600 to-red-700 px-6 py-8 shadow-2xl shadow-red-600/20 sm:mt-16 sm:px-10 sm:py-10">
          <div className="pointer-events-none absolute -top-20 -right-10 size-56 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-orange-300/10 blur-3xl" />

          <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4 sm:items-center">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur">
                <HeartPulse className="size-5" />
              </span>
              <div>
                <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Together, we can save lives.
                </h3>
                <p className="mt-1 text-sm text-white/80 sm:text-base">
                  Your next donation could be someone&apos;s hope.
                </p>
              </div>
            </div>

            <Link
              href="/register"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 shrink-0 rounded-full bg-white px-6 text-sm font-semibold text-red-600 shadow-lg shadow-red-950/10 hover:-translate-y-0.5 hover:bg-white hover:text-red-700"
              )}
            >
              <Droplet className="size-4 fill-current" />
              Become a Donor
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
