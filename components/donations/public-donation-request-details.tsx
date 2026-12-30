"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, usePathname, useRouter } from "next/navigation"
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Droplet,
  HeartHandshake,
  Home,
  Loader2,
  Mail,
  MapPin,
  UserRound,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DonateDialog } from "@/components/donations/donate-dialog"
import { DonationStatusBadge } from "@/components/dashboard/donation-status-badge"
import { useSession } from "@/lib/auth-client"
import { backendAuthFetch } from "@/lib/backend-api"
import { formatDate, formatTime } from "@/lib/format"
import { toDashboardUser } from "@/lib/session-user"
import type { BackendResponse, DonationRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

function DetailItem({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <div className="mt-1 text-sm leading-relaxed">{children}</div>
    </div>
  )
}

export function PublicDonationRequestDetails() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    request?: DonationRequest
    error?: string
  } | null>(null)
  const [donateOpen, setDonateOpen] = useState(false)

  const hasSession = Boolean(session?.user)
  const key = `${id ?? ""}|${refreshIndex}`

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, session, router, pathname])

  useEffect(() => {
    if (!id || !hasSession) return

    let active = true
    backendAuthFetch<BackendResponse<DonationRequest>>(`/donations/${id}`)
      .then((result) => {
        if (active) setState({ key, request: result.data })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            error:
              error instanceof Error
                ? error.message
                : "Failed to load donation request",
          })
        }
      })

    return () => {
      active = false
    }
  }, [id, key, hasSession])

  if (isPending || !session?.user) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="size-6 animate-spin text-red-500" />
        <p className="text-sm text-muted-foreground">
          {isPending
            ? "Checking your session..."
            : "Redirecting you to sign in..."}
        </p>
      </div>
    )
  }

  const current = state?.key === key ? state : null
  const loading = !current
  const request = current?.request
  const error = current?.error
  const user = toDashboardUser(session.user)

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-56 rounded-3xl" />
          <Skeleton className="h-56 rounded-3xl" />
        </div>
        <Skeleton className="h-44 w-full rounded-3xl" />
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/donation-requests"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 rounded-xl"
          )}
        >
          <ArrowLeft />
          Back to requests
        </Link>
        <Alert variant="destructive" className="rounded-2xl">
          <AlertTitle>Could not load donation request</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error || "Donation request not found."}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setRefreshIndex((value) => value + 1)}
            >
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  const isOwner = request.requesterId === user.id
  const canDonate =
    request.status === "pending" &&
    user.role === "donor" &&
    !isOwner &&
    user.status !== "blocked"
  const donateDisabledReason =
    user.role !== "donor"
      ? "Only donor accounts can confirm donation requests."
      : isOwner
        ? "You cannot donate to your own request."
        : user.status === "blocked"
          ? "Your account is blocked, so you cannot donate."
          : null
  const showDonor =
    Boolean(request.donorName) && request.status !== "pending"

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Link
            href="/donation-requests"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-9 w-fit rounded-xl"
            )}
          >
            <ArrowLeft />
            Back to requests
          </Link>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <DonationStatusBadge status={request.status} />
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-600 ring-1 ring-red-500/15 dark:text-red-300">
                <Droplet className="size-3.5 fill-current" />
                {request.bloodGroup}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {request.recipientName}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Request created {formatDate(request.createdAt)}
            </p>
          </div>
        </div>

        {request.status === "pending" ? (
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <Button
              size="lg"
              disabled={!canDonate}
              title={donateDisabledReason ?? undefined}
              onClick={() => setDonateOpen(true)}
              className="h-10 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500 disabled:opacity-60"
            >
              <HeartHandshake />
              Donate
            </Button>
            {donateDisabledReason ? (
              <p className="max-w-xs text-xs text-muted-foreground sm:text-right">
                {donateDisabledReason}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
          <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Building2 className="size-4 text-red-500" />
              Recipient & Hospital
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 py-5 sm:px-6">
            <DetailItem label="Recipient name">
              <span className="font-medium">{request.recipientName}</span>
            </DetailItem>
            <DetailItem label="District & upazila">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-4 text-red-500" />
                {request.recipientDistrict}, {request.recipientUpazila}
              </span>
            </DetailItem>
            <DetailItem label="Hospital name">
              {request.hospitalName}
            </DetailItem>
            <DetailItem label="Full address">
              <span className="text-muted-foreground">{request.address}</span>
            </DetailItem>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
            <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <Calendar className="size-4 text-red-500" />
                Donation Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 px-5 py-5 sm:grid-cols-3 sm:px-6">
              <DetailItem label="Blood group">
                <span className="text-lg font-bold text-red-600 dark:text-red-300">
                  {request.bloodGroup}
                </span>
              </DetailItem>
              <DetailItem label="Date">
                <span className="flex items-center gap-1.5 font-medium">
                  <Calendar className="size-3.5 text-red-500" />
                  {formatDate(request.donationDate)}
                </span>
              </DetailItem>
              <DetailItem label="Time">
                <span className="flex items-center gap-1.5 font-medium">
                  <Clock className="size-3.5 text-red-500" />
                  {formatTime(request.donationTime)}
                </span>
              </DetailItem>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
            <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <UserRound className="size-4 text-red-500" />
                Requester Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-5 py-5 sm:px-6">
              <DetailItem label="Requester name">
                <span className="font-medium">{request.requesterName}</span>
              </DetailItem>
              <DetailItem label="Requester email">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <Mail className="size-3.5" />
                  {request.requesterEmail}
                </span>
              </DetailItem>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
          <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <HeartHandshake className="size-4 text-red-500" />
              Donor Information
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 py-5 sm:px-6">
            {showDonor ? (
              <div className="space-y-3">
                <DetailItem label="Donor name">
                  <span className="font-medium">{request.donorName}</span>
                </DetailItem>
                <DetailItem label="Donor email">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Mail className="size-3.5" />
                    {request.donorEmail}
                  </span>
                </DetailItem>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {request.status === "pending"
                  ? "No donor has confirmed this request yet. Sign in as a donor to help."
                  : "No donor information is available for this request."}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
          <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Home className="size-4 text-red-500" />
              Request Message
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 py-5 sm:px-6">
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {request.message}
            </p>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t border-border/60 pt-4 text-xs text-muted-foreground">
              <span>Created: {formatDate(request.createdAt)}</span>
              <span>Last updated: {formatDate(request.updatedAt)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {request.status === "pending" ? (
        <DonateDialog
          open={donateOpen}
          onOpenChange={setDonateOpen}
          request={request}
          donorName={user.name}
          donorEmail={user.email}
          onDonated={() => setRefreshIndex((value) => value + 1)}
        />
      ) : null}
    </div>
  )
}
