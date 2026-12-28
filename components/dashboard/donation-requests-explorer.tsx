"use client"

import { useState } from "react"
import Link from "next/link"
import { ListFilter, PlusCircle } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { DashboardPagination } from "@/components/dashboard/dashboard-pagination"
import { DonationRequestTable } from "@/components/dashboard/donation-request-table"
import { useDonationRequests } from "@/hooks/use-donation-requests"
import { useSession } from "@/lib/auth-client"
import { DONATION_STATUSES } from "@/lib/constants"
import { toDashboardUser } from "@/lib/session-user"
import { cn } from "@/lib/utils"

type DonationRequestsExplorerProps = {
  scope: "mine" | "all"
  title: string
  description: string
  showCreateButton?: boolean
}

const statusLabels: Record<string, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
}

export function DonationRequestsExplorer({
  scope,
  title,
  description,
  showCreateButton = false,
}: DonationRequestsExplorerProps) {
  const { data: session, isPending } = useSession()
  const [status, setStatus] = useState("all")
  const [page, setPage] = useState(1)

  const { data, loading, error, refresh } = useDonationRequests({
    scope,
    status,
    page,
    limit: 10,
    enabled: Boolean(session?.user),
  })

  if (isPending || !session?.user) {
    return (
      <Card className="rounded-3xl border-border/60 bg-card py-0 shadow-sm">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-48 rounded-lg bg-muted" />
            <div className="h-28 w-full rounded-2xl bg-muted" />
          </div>
        </CardContent>
      </Card>
    )
  }

  const user = toDashboardUser(session.user)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {showCreateButton ? (
          <Link
            href="/dashboard/create-donation-request"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 w-fit rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
            )}
          >
            <PlusCircle />
            Create Donation Request
          </Link>
        ) : null}
      </div>

      <Card className="rounded-3xl border-border/60 bg-card/80 py-0 shadow-sm">
        <CardHeader className="gap-3 border-b border-border/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <CardTitle className="text-base font-semibold">
              {scope === "mine" ? "Your requests" : "All donation requests"}
            </CardTitle>
            <CardDescription className="mt-0.5 text-xs">
              {data
                ? `${data.total} request${data.total === 1 ? "" : "s"} found`
                : "Loading requests..."}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-medium text-muted-foreground sm:inline-flex sm:items-center sm:gap-1.5">
              <ListFilter className="size-3.5" />
              Status
            </span>
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value ?? "all")
                setPage(1)
              }}
            >
              <SelectTrigger className="h-10! w-44 rounded-xl px-3">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {DONATION_STATUSES.map((item) => (
                  <SelectItem key={item} value={item}>
                    {statusLabels[item]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 p-4 sm:p-5">
          {error ? (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center">
              <p className="text-sm text-destructive">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="rounded-lg"
                onClick={refresh}
              >
                Try again
              </Button>
            </div>
          ) : null}

          <DonationRequestTable
            requests={data?.data ?? []}
            role={user.role}
            currentUserId={user.id}
            loading={loading}
            onChanged={refresh}
            emptyMessage={
              status === "all"
                ? "No donation requests found."
                : `No ${statusLabels[status]?.toLowerCase()} donation requests found.`
            }
          />

          {data ? (
            <DashboardPagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onPageChange={setPage}
            />
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}
