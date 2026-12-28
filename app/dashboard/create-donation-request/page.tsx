"use client"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Skeleton } from "@/components/ui/skeleton"
import { DonationRequestForm } from "@/components/dashboard/donation-request-form"
import { useSession } from "@/lib/auth-client"
import { toDashboardUser } from "@/lib/session-user"

export default function CreateDonationRequestPage() {
  const { data: session, isPending } = useSession()

  if (isPending || !session?.user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-[520px] w-full rounded-3xl" />
      </div>
    )
  }

  const user = toDashboardUser(session.user)

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create Donation Request
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Share the details of the patient who needs blood. New requests are
          created with a pending status automatically.
        </p>
      </div>

      {user.status === "blocked" ? (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertTitle>Your account is blocked</AlertTitle>
          <AlertDescription>
            Blocked accounts cannot create donation requests. Please contact an
            administrator to resolve this.
          </AlertDescription>
        </Alert>
      ) : null}

      <DonationRequestForm mode="create" user={user} />
    </div>
  )
}
