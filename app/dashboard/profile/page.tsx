"use client"

import { useEffect, useState } from "react"
import { UserRound } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ProfileForm } from "@/components/dashboard/profile-form"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { toDashboardUser } from "@/lib/session-user"
import type { User } from "@/lib/types"

export default function ProfilePage() {
  const { data: session, isPending } = useSession()
  const [profile, setProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshIndex, setRefreshIndex] = useState(0)

  useEffect(() => {
    let active = true

    apiFetch<{ data: User }>("/api/users/me")
      .then((result) => {
        if (!active) return
        setProfile(result.data)
        setError(null)
        setLoading(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(
          err instanceof Error ? err.message : "Failed to load your profile"
        )
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [refreshIndex])

  function retry() {
    setLoading(true)
    setRefreshIndex((value) => value + 1)
  }

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    )
  }

  const fallbackUser = session?.user ? toDashboardUser(session.user) : null
  const user = profile ?? (!loading ? null : fallbackUser)

  if (loading || !user) {
    if (error) {
      return (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertTitle>Could not load your profile</AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={retry}>
              Try again
            </Button>
          </AlertDescription>
        </Alert>
      )
    }

    return (
      <Card className="rounded-3xl border-border/60 bg-card py-0 shadow-sm">
        <CardContent className="space-y-5 p-6">
          <div className="flex items-center gap-4">
            <Skeleton className="size-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-56" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-11 rounded-xl" />
            <Skeleton className="h-11 rounded-xl" />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-11 rounded-xl" />
            <Skeleton className="h-11 rounded-xl" />
            <Skeleton className="h-11 rounded-xl" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <UserRound className="size-4 text-red-500" />
        Manage the personal information shown on your account.
      </div>
      <ProfileForm user={user} />
    </div>
  )
}
