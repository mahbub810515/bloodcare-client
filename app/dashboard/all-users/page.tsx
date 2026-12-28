"use client"

import { useEffect, useState } from "react"
import {
  ListFilter,
  RefreshCw,
  UsersRound,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { UserManagementTable } from "@/components/dashboard/user-management-table"
import { apiFetch } from "@/lib/api-client"
import { useSession } from "@/lib/auth-client"
import { toDashboardUser } from "@/lib/session-user"
import type { User } from "@/lib/types"

type StatusFilter = "all" | "active" | "blocked"

export default function AllUsersPage() {
  const { data: session, isPending } = useSession()
  const [filter, setFilter] = useState<StatusFilter>("all")
  const [refreshIndex, setRefreshIndex] = useState(0)
  const [state, setState] = useState<{
    key: string
    users?: User[]
    error?: string
  } | null>(null)

  const key = `${filter}|${refreshIndex}`

  useEffect(() => {
    if (!session?.user) return

    let active = true
    apiFetch<{ data: User[] }>(`/api/users?status=${filter}`)
      .then((result) => {
        if (active) setState({ key, users: result.data })
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            key,
            error:
              error instanceof Error ? error.message : "Failed to load users",
          })
        }
      })

    return () => {
      active = false
    }
  }, [key, filter, session?.user])

  const current = state?.key === key ? state : null
  const loading = Boolean(session?.user) && !current

  if (isPending || !session?.user) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    )
  }

  const user = toDashboardUser(session.user)

  if (user.role !== "admin") {
    return null
  }

  function refresh() {
    setRefreshIndex((value) => value + 1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            All Users
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Manage donor, volunteer and admin accounts. Block or unblock users
            and update roles.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
            <ListFilter className="size-3.5" />
            Status
          </span>
          <Select
            value={filter}
            onValueChange={(value) => {
              setFilter((value as StatusFilter) ?? "all")
            }}
          >
            <SelectTrigger className="h-10! w-40 rounded-xl px-3">
              <SelectValue placeholder="Filter users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All users</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh users"
            className="size-10 rounded-xl"
            onClick={refresh}
          >
            <RefreshCw />
          </Button>
        </div>
      </div>

      <Card className="rounded-3xl border-border/60 bg-card/80 py-0 shadow-sm">
        <CardContent className="space-y-4 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-medium">
            <UsersRound className="size-4 text-red-500" />
            {current?.users
              ? `${current.users.length} user${current.users.length === 1 ? "" : "s"}`
              : "Loading users..."}
          </div>

          {current?.error ? (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertTitle>Could not load users</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>{current.error}</span>
                <Button variant="outline" size="sm" onClick={refresh}>
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}

          <UserManagementTable
            users={current?.users ?? []}
            currentUserId={user.id}
            loading={loading}
            onChanged={refresh}
          />
        </CardContent>
      </Card>
    </div>
  )
}
