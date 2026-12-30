import Link from "next/link"
import {
  ArrowRight,
  Building2,
  Calendar,
  Clock,
  Droplet,
  Eye,
  MapPin,
} from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { formatDate, formatTime } from "@/lib/format"
import type { PublicDonationRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

type PublicDonationRequestCardProps = {
  request: PublicDonationRequest
}

export function PublicDonationRequestCard({
  request,
}: PublicDonationRequestCardProps) {
  return (
    <Card className="group flex h-full flex-col rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/25 hover:shadow-md motion-reduce:transform-none">
      <CardHeader className="gap-3 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-5 py-5">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex min-w-12 items-center justify-center gap-1.5 rounded-full bg-red-500/10 px-3 py-1.5 text-sm font-bold text-red-600 ring-1 ring-red-500/15 dark:text-red-300">
            <Droplet className="size-3.5 fill-current" />
            {request.bloodGroup}
          </span>
          <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/20 dark:text-amber-300">
            Pending
          </span>
        </div>
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Recipient
          </p>
          <CardTitle className="mt-1 text-xl font-bold tracking-tight">
            {request.recipientName}
          </CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4 px-5 py-5">
        <div className="grid gap-3 text-sm">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 size-4 shrink-0 text-red-500" />
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Location
              </p>
              <p className="font-medium">
                {request.recipientUpazila}, {request.recipientDistrict}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Building2 className="mt-0.5 size-4 shrink-0 text-red-500" />
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                Hospital
              </p>
              <p className="font-medium">{request.hospitalName}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 size-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Date
                </p>
                <p className="font-medium">
                  {formatDate(request.donationDate)}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 size-4 shrink-0 text-red-500" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Time
                </p>
                <p className="font-medium">
                  {formatTime(request.donationTime)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t border-border/60 px-5 py-4">
        <Link
          href={`/donation-requests/${request.id}`}
          className={cn(
            buttonVariants({ size: "lg" }),
            "h-11 w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
          )}
        >
          <Eye />
          View Details
          <ArrowRight className="ml-auto" />
        </Link>
      </CardFooter>
    </Card>
  )
}
