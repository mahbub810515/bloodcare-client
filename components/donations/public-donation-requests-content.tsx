"use client"

import { useState } from "react"
import { ClipboardList, Droplet, RefreshCw } from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DashboardPagination } from "@/components/dashboard/dashboard-pagination"
import { PublicDonationRequestCard } from "@/components/donations/public-donation-request-card"
import { usePublicDonationRequests } from "@/hooks/use-public-donation-requests"

export function PublicDonationRequestsContent() {
  const [page, setPage] = useState(1)
  const { data, loading, error, refresh } = usePublicDonationRequests(page, 9)
  const requests = data?.data ?? []

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Badge
            variant="secondary"
            className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-red-600 dark:text-red-300"
          >
            <Droplet className="size-3.5 fill-current" />
            Live requests
          </Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Pending Blood Donation Requests
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Browse open requests from patients and families who need blood.
            Sign in to view full details and confirm a donation.
          </p>
        </div>
        <Button
          variant="outline"
          size="lg"
          onClick={refresh}
          disabled={loading}
          className="h-11 w-fit rounded-xl"
        >
          <RefreshCw className={loading ? "animate-spin" : undefined} />
          Refresh
        </Button>
      </section>

      <div className="mt-8 space-y-5">
        {error ? (
          <Alert variant="destructive" className="rounded-2xl">
            <AlertTitle>Could not load donation requests</AlertTitle>
            <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={refresh}>
                Try again
              </Button>
            </AlertDescription>
          </Alert>
        ) : null}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card
                key={index}
                className="h-full rounded-3xl border-border/60 py-0"
              >
                <CardContent className="space-y-4 p-5">
                  <div className="flex justify-between">
                    <Skeleton className="h-7 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-7 w-2/3" />
                  <Skeleton className="h-16 w-full rounded-xl" />
                  <Skeleton className="h-11 w-full rounded-xl" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : requests.length === 0 && !error ? (
          <Card className="rounded-3xl border border-dashed border-border/70 bg-card/80 py-0">
            <CardContent className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-300">
                <ClipboardList className="size-6" />
              </span>
              <h2 className="text-lg font-semibold">
                No pending donation requests
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                All current requests have been handled. Check back later or
                create a request from your dashboard if someone needs blood.
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {requests.map((request) => (
                <PublicDonationRequestCard
                  key={request.id}
                  request={request}
                />
              ))}
            </div>
            {data ? (
              <DashboardPagination
                page={data.meta.page}
                totalPages={Math.max(1, data.meta.totalPages)}
                total={data.meta.total}
                onPageChange={setPage}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
