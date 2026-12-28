"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { DonationRequestForm } from "@/components/dashboard/donation-request-form"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { toDashboardUser } from "@/lib/session-user"
import type { DonationRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function EditDonationRequestPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const { data: session, isPending } = useSession()
  const [state, setState] = useState<{
    id: string
    request?: DonationRequest
    error?: string
  } | null>(null)
  const hasSession = Boolean(session?.user)

  useEffect(() => {
    if (!id || !hasSession) return

    let active = true
    apiFetch<{ data: DonationRequest }>(`/api/donation-requests/${id}`)
      .then((result) => {
        if (active) setState({ id, request: result.data })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            id,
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
  }, [id, hasSession])

  if (isPending || !session?.user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-[520px] w-full rounded-3xl" />
      </div>
    )
  }

  const user = toDashboardUser(session.user)
  const current = state?.id === id ? state : null
  const loading = Boolean(id) && !current

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-[520px] w-full rounded-3xl" />
      </div>
    )
  }

  if (current?.error || !current?.request) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 rounded-xl"
          )}
        >
          <ArrowLeft />
          Back to Dashboard
        </Link>
        <Alert variant="destructive" className="rounded-2xl">
          <AlertTitle>Could not load donation request</AlertTitle>
          <AlertDescription>
            {current?.error || "Donation request not found."}
          </AlertDescription>
        </Alert>
        <Button variant="outline" className="rounded-xl" render={<Link href="/dashboard" />}>
          Return to Dashboard
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3">
        <Link
          href={`/dashboard/donation-requests/${current.request.id}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-9 w-fit rounded-xl"
          )}
        >
          <ArrowLeft />
          Back to Details
        </Link>
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Edit Donation Request
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Update the recipient, hospital or donation details. The request
            status is managed separately.
          </p>
        </div>
      </div>

      <DonationRequestForm
        mode="edit"
        user={user}
        request={current.request}
      />
    </div>
  )
}
