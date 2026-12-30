"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BadgeCheck,
  CalendarClock,
  Droplet,
  Eye,
  MapPin,
  ShieldCheck,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getInitials } from "@/lib/format"
import type { PublicDonor } from "@/lib/types"
import { cn } from "@/lib/utils"

type DonorCardProps = {
  donor: PublicDonor
}

export function DonorCard({ donor }: DonorCardProps) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Card className="group flex h-full flex-col rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/25 hover:shadow-md motion-reduce:transform-none">
        <CardHeader className="gap-4 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-5 py-5">
          <div className="flex items-start justify-between gap-3">
            <Avatar className="size-12 ring-2 ring-red-500/20 ring-offset-2 ring-offset-background">
              {donor.image ? (
                <AvatarImage src={donor.image} alt={donor.name} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 font-semibold text-white">
                {getInitials(donor.name)}
              </AvatarFallback>
            </Avatar>
            <span className="inline-flex min-w-12 items-center justify-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1.5 text-sm font-bold text-red-600 ring-1 ring-red-500/15 dark:text-red-300">
              <Droplet className="size-3.5 fill-current" />
              {donor.bloodGroup}
            </span>
          </div>
          <div>
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Donor
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight">
              {donor.name}
            </h2>
          </div>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-4 px-5 py-5">
          <div className="flex items-start gap-2.5 text-sm">
            <MapPin className="mt-0.5 size-4 shrink-0 text-red-500" />
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Location
              </p>
              <p className="font-medium">
                {donor.upazila}, {donor.district}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5 text-sm">
            <BadgeCheck className="mt-0.5 size-4 shrink-0 text-red-500" />
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Availability
              </p>
              <Badge
                variant="secondary"
                className={cn(
                  "mt-1 rounded-full",
                  donor.available
                    ? "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-300"
                    : "bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/20 dark:text-amber-300"
                )}
              >
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    donor.available ? "bg-emerald-500" : "bg-amber-500"
                  )}
                />
                {donor.available ? "Available to donate" : "Unavailable"}
              </Badge>
            </div>
          </div>
        </CardContent>

        <CardFooter className="border-t border-border/60 px-5 py-4">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setOpen(true)}
            className="h-11 w-full rounded-xl border-red-500/20 font-semibold hover:bg-red-500/5 hover:text-red-600 dark:hover:text-red-300"
          >
            <Eye />
            View Details
          </Button>
        </CardFooter>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Donor details</DialogTitle>
            <DialogDescription>
              Public profile information shared for donor matching.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-5 py-1">
            <div className="flex items-center gap-4">
              <Avatar className="size-14 ring-2 ring-red-500/20 ring-offset-2 ring-offset-background">
                {donor.image ? (
                  <AvatarImage src={donor.image} alt={donor.name} />
                ) : null}
                <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 text-base font-semibold text-white">
                  {getInitials(donor.name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{donor.name}</p>
                <p className="text-sm text-muted-foreground">
                  {donor.bloodGroup} blood donor
                </p>
              </div>
            </div>

            <div className="grid gap-3 rounded-2xl border border-border/60 bg-muted/30 p-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Droplet className="size-4 text-red-500" />
                  Blood group
                </span>
                <span className="font-semibold">{donor.bloodGroup}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4 text-red-500" />
                  Location
                </span>
                <span className="text-right font-semibold">
                  {donor.upazila}, {donor.district}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <CalendarClock className="size-4 text-red-500" />
                  Availability
                </span>
                <span className="font-semibold">
                  {donor.available ? "Available" : "Unavailable"}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
              <p>
                Donor contact details are kept private. Sign in to view and
                respond to donation requests, or share this profile through a
                verified request.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Close
            </Button>
            <Link
              href="/donation-requests"
              className={cn(
                buttonVariants(),
                "bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white hover:from-rose-500 hover:to-red-500"
              )}
            >
              View Donation Requests
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
