"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import {
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Clock,
  Droplet,
  HeartHandshake,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  UserRound,
  X,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { DeleteConfirmationDialog } from "@/components/dashboard/delete-confirmation-dialog"
import { DonationStatusBadge } from "@/components/dashboard/donation-status-badge"
import { apiFetch, apiSend } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { formatDate, formatTime } from "@/lib/format"
import { toDashboardUser } from "@/lib/session-user"
import type { DonationRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

type StatusTarget = "done" | "canceled"

export default function DonationRequestDetailsPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const { data: session, isPending } = useSession()
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    request?: DonationRequest
    error?: string
  } | null>(null)
  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null)
  const [donateOpen, setDonateOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)

  const hasSession = Boolean(session?.user)
  const key = `${id ?? ""}|${refreshIndex}`

  useEffect(() => {
    if (!id || !hasSession) return

    let active = true
    apiFetch<{ data: DonationRequest }>(`/api/donation-requests/${id}`)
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

  const current = state?.key === key ? state : null
  const loading = hasSession && !current
  const request = current?.request
  const error = current?.error

  async function handleDonate() {
    if (!request) return
    setBusy("donate")
    try {
      await apiSend(`/api/donation-requests/${request.id}`, "PATCH", {
        action: "donate",
      })
      toast.add({
        title: "Thank you for donating!",
        description: `The request for ${request.recipientName} is now in progress.`,
      })
      setDonateOpen(false)
      setRefreshIndex((value) => value + 1)
    } catch (err) {
      toast.add({
        title: "Could not confirm donation",
        description: err instanceof Error ? err.message : "Please try again.",
      })
    } finally {
      setBusy(null)
    }
  }

  async function handleStatusChange() {
    if (!request || !statusTarget) return
    try {
      await apiSend(`/api/donation-requests/${request.id}`, "PATCH", {
        status: statusTarget,
      })
      toast.add({
        title:
          statusTarget === "done"
            ? "Request marked as done"
            : "Request canceled",
        description: `The request for ${request.recipientName} was updated.`,
      })
      setRefreshIndex((value) => value + 1)
    } catch (err) {
      toast.add({
        title: "Could not update request",
        description: err instanceof Error ? err.message : "Please try again.",
      })
      throw err
    }
  }

  if (isPending || !session?.user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-72 w-full rounded-3xl" />
      </div>
    )
  }

  const user = toDashboardUser(session.user)
  const backHref =
    user.role === "donor"
      ? "/dashboard/my-donation-requests"
      : "/dashboard/all-blood-donation-request"

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-36 w-full rounded-3xl" />
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
        </div>
        <Skeleton className="h-40 w-full rounded-3xl" />
      </div>
    )
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link
          href={backHref}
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
  const canManage =
    user.role === "admin" || (user.role === "donor" && isOwner)
  const canChangeStatus =
    user.role === "admin" ||
    user.role === "volunteer" ||
    (user.role === "donor" && isOwner)
  const canDonate = request.status === "pending" && user.status !== "blocked"
  const showDonor =
    Boolean(request.donorName) &&
    (request.status === "inprogress" ||
      request.status === "done" ||
      request.status === "canceled")

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Link
            href={backHref}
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
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              {request.recipientName}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Created {formatDate(request.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManage ? (
            <Link
              href={`/dashboard/donation-requests/${request.id}/edit`}
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-10 rounded-xl px-3.5 font-semibold"
              )}
            >
              <Pencil />
              Edit
            </Link>
          ) : null}
          {canDonate ? (
            <Button
              size="lg"
              onClick={() => setDonateOpen(true)}
              className="h-10 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
            >
              <HeartHandshake />
              Donate
            </Button>
          ) : null}
          {request.status === "inprogress" && canChangeStatus ? (
            <>
              <Button
                variant="outline"
                size="lg"
                className="h-10 rounded-xl border-emerald-500/30 px-3.5 font-semibold text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                onClick={() => setStatusTarget("done")}
              >
                <Check />
                Done
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-10 rounded-xl border-rose-500/30 px-3.5 font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                onClick={() => setStatusTarget("canceled")}
              >
                <X />
                Cancel
              </Button>
            </>
          ) : null}
        </div>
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
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Recipient
              </p>
              <p className="mt-1 font-medium">{request.recipientName}</p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Location
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm">
                <MapPin className="size-4 text-red-500" />
                {request.recipientDistrict}, {request.recipientUpazila}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Hospital
              </p>
              <p className="mt-1 text-sm">{request.hospitalName}</p>
            </div>
            <div>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                Full address
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {request.address}
              </p>
            </div>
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
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Blood group
                </p>
                <p className="mt-1 text-lg font-bold text-red-600 dark:text-red-300">
                  {request.bloodGroup}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <Calendar className="size-3.5" />
                  Date
                </p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(request.donationDate)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  <Clock className="size-3.5" />
                  Time
                </p>
                <p className="mt-1 text-sm font-medium">
                  {formatTime(request.donationTime)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
            <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base font-semibold">
                <UserRound className="size-4 text-red-500" />
                Requester
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 px-5 py-5 sm:px-6">
              <p className="font-medium">{request.requesterName}</p>
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Mail className="size-3.5" />
                {request.requesterEmail}
              </p>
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
              <div className="space-y-2">
                <p className="font-medium">{request.donorName}</p>
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Mail className="size-3.5" />
                  {request.donorEmail}
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                {request.status === "pending"
                  ? "No donor has confirmed this request yet. Click Donate to help."
                  : "No donor information is available for this request."}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
          <CardHeader className="border-b border-border/60 px-5 py-4 sm:px-6">
            <CardTitle className="text-base font-semibold">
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

      <Dialog open={donateOpen} onOpenChange={setDonateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Donate for {request.recipientName}</DialogTitle>
            <DialogDescription>
              Confirm your donor details. The request status will change from
              pending to in progress.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <Field>
              <FieldLabel htmlFor="donate-name">Donor name</FieldLabel>
              <Input
                id="donate-name"
                value={user.name}
                readOnly
                disabled
                className="h-11 rounded-xl bg-muted/40"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="donate-email">Donor email</FieldLabel>
              <Input
                id="donate-email"
                value={user.email}
                readOnly
                disabled
                className="h-11 rounded-xl bg-muted/40"
              />
              <FieldDescription>
                Your account details are used as the donor contact.
              </FieldDescription>
            </Field>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDonateOpen(false)}
              disabled={busy === "donate"}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDonate}
              disabled={busy === "donate"}
              className="bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white hover:from-rose-500 hover:to-red-500"
            >
              {busy === "donate" ? (
                <Loader2 className="animate-spin" />
              ) : (
                <HeartHandshake />
              )}
              {busy === "donate" ? "Confirming..." : "Confirm Donation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmationDialog
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null)
        }}
        title={
          statusTarget === "done"
            ? "Mark request as done?"
            : "Cancel this donation request?"
        }
        description={
          statusTarget === "done"
            ? `This will mark the donation request for ${request.recipientName} as done.`
            : `This will mark the donation request for ${request.recipientName} as canceled.`
        }
        confirmLabel={statusTarget === "done" ? "Mark as Done" : "Cancel Request"}
        cancelLabel="Keep Request"
        variant={statusTarget === "done" ? "default" : "destructive"}
        onConfirm={handleStatusChange}
      />
    </div>
  )
}
