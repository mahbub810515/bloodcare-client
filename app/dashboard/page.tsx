"use client"

import Link from "next/link"
import {
  ArrowRight,
  ClipboardList,
  Droplet,
  HandHeart,
  PlusCircle,
  ReceiptText,
  UsersRound,
  Wallet,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card"
import { DonationRequestTable } from "@/components/dashboard/donation-request-table"
import { useDashboardStats } from "@/hooks/use-dashboard-stats"
import { useDonationRequests } from "@/hooks/use-donation-requests"
import { useSession } from "@/lib/auth-client"
import { formatCurrency } from "@/lib/format"
import { toDashboardUser } from "@/lib/session-user"
import { cn } from "@/lib/utils"

export default function DashboardHomePage() {
  const { data: session, isPending } = useSession()
  const role = session?.user?.role ?? "donor"
  const isDonor = role === "donor"

  const recent = useDonationRequests({
    scope: "mine",
    page: 1,
    limit: 3,
    enabled: Boolean(session?.user) && isDonor,
  })
  const stats = useDashboardStats(Boolean(session?.user) && !isDonor)

  if (isPending || !session?.user) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
          <Skeleton className="h-36 rounded-3xl" />
        </div>
      </div>
    )
  }

  const user = toDashboardUser(session.user)
  const recentRequests = recent.data?.data ?? []
  const showRecent = recent.loading || recentRequests.length > 0

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-red-500/15 bg-gradient-to-br from-rose-600 via-red-600 to-red-800 px-5 py-7 text-white shadow-xl shadow-red-600/15 sm:px-8 sm:py-9">
        <div className="pointer-events-none absolute -top-20 -right-10 size-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full bg-orange-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur">
              <Droplet className="size-3.5 fill-white/30" />
              {user.role === "donor"
                ? "Donor Dashboard"
                : user.role === "admin"
                  ? "Admin Dashboard"
                  : "Volunteer Dashboard"}
            </p>
            <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {user.name || "there"}!
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/80 sm:text-base">
              {user.role === "donor"
                ? "Your next donation could be someone's hope. Manage your requests and keep track of every donation."
                : user.role === "admin"
                  ? "Here is an overview of BloodCare users, funding, and donation requests."
                  : "Help coordinate donation requests and keep donors and recipients connected."}
            </p>
          </div>
          {user.role === "donor" ? (
            <Link
              href="/dashboard/create-donation-request"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 w-fit shrink-0 rounded-full bg-white px-5 font-semibold text-red-600 shadow-lg shadow-red-950/10 hover:bg-white hover:text-red-700"
              )}
            >
              <PlusCircle />
              Create Request
            </Link>
          ) : null}
        </div>
      </section>

      {user.status === "blocked" ? (
        <Alert variant="destructive" className="rounded-2xl">
          <AlertTitle>Your account is blocked</AlertTitle>
          <AlertDescription>
            You can still browse the dashboard, but you cannot create new
            donation requests. Contact an administrator for help.
          </AlertDescription>
        </Alert>
      ) : null}

      {isDonor ? (
        <div className="space-y-6">
          {showRecent ? (
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold tracking-tight">
                    Recent Donation Requests
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your latest three donation requests.
                  </p>
                </div>
                <Link
                  href="/dashboard/my-donation-requests"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "h-10 w-fit rounded-xl px-3.5 font-semibold"
                  )}
                >
                  View My All Requests
                  <ArrowRight className="size-4 text-red-500" />
                </Link>
              </div>

              {recent.error ? (
                <Alert variant="destructive" className="rounded-2xl">
                  <AlertTitle>Could not load your requests</AlertTitle>
                  <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <span>{recent.error}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={recent.refresh}
                    >
                      Try again
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : null}

              <DonationRequestTable
                requests={recentRequests}
                role={user.role}
                currentUserId={user.id}
                loading={recent.loading}
                onChanged={recent.refresh}
              />
            </section>
          ) : (
            <Card className="rounded-3xl border border-dashed border-border/70 bg-card/80 py-0">
              <CardHeader className="items-start gap-2 px-5 py-6 sm:px-7">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-300">
                  <ClipboardList className="size-5" />
                </span>
                <CardTitle className="text-lg font-semibold">
                  No donation requests yet
                </CardTitle>
                <CardDescription className="max-w-lg text-sm leading-relaxed">
                  When you create a donation request, your latest three
                  requests will appear here for quick access.
                </CardDescription>
              </CardHeader>
              <CardContent className="px-5 pb-6 sm:px-7">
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
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {stats.error ? (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertTitle>Could not load statistics</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>{stats.error}</span>
                <Button variant="outline" size="sm" onClick={stats.refresh}>
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <DashboardStatCard
              title="Total Donors"
              value={stats.stats?.totalDonors ?? 0}
              icon={UsersRound}
              tone="red"
              description="Registered donor accounts"
              loading={stats.loading}
            />
            <DashboardStatCard
              title="Total Funding"
              value={stats.stats?.totalFunding ?? 0}
              icon={Wallet}
              tone="emerald"
              description="Verified paid contributions through the platform"
              loading={stats.loading}
              valueFormatter={(value) => formatCurrency(Number(value))}
            />
            <DashboardStatCard
              title="Funding Transactions"
              value={stats.stats?.totalFundingTransactions ?? 0}
              icon={ReceiptText}
              tone="emerald"
              description="Successful paid funding transactions"
              loading={stats.loading}
            />
            <DashboardStatCard
              title="Total Blood Donation Requests"
              value={stats.stats?.totalRequests ?? 0}
              icon={HandHeart}
              tone="blue"
              description="Requests created across BloodCare"
              loading={stats.loading}
            />
          </section>

          <section className="flex flex-wrap gap-3">
            <Link
              href="/dashboard/all-blood-donation-request"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 rounded-xl px-4 font-semibold"
              )}
            >
              <HandHeart className="text-red-500" />
              View All Donation Requests
            </Link>
            {user.role === "admin" ? (
              <Link
                href="/dashboard/all-users"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl px-4 font-semibold"
                )}
              >
                <UsersRound className="text-red-500" />
                Manage Users
              </Link>
            ) : null}
          </section>
        </div>
      )}
    </div>
  )
}
