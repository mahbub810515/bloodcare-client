"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import {
  CreditCard,
  HandHeart,
  Loader2,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { DashboardStatCard } from "@/components/dashboard/dashboard-stat-card"
import { FundingTable } from "@/components/funding/funding-table"
import { GiveFundDialog } from "@/components/funding/give-fund-dialog"
import { useFundingHistory, useFundingStats } from "@/hooks/use-funding"
import { useSession } from "@/lib/auth-client"
import { formatCurrency } from "@/lib/format"
import { toDashboardUser } from "@/lib/session-user"

const sortOptions = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "amount:desc", label: "Highest amount" },
  { value: "amount:asc", label: "Lowest amount" },
] as const

type FundingSortValue = (typeof sortOptions)[number]["value"]

export function FundingContent() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<FundingSortValue>("createdAt:desc")
  const [giveOpen, setGiveOpen] = useState(false)

  const hasSession = Boolean(session?.user)

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, session, router, pathname])

  const user = session?.user ? toDashboardUser(session.user) : null
  const isPrivileged = user?.role === "admin" || user?.role === "volunteer"
  const [sortBy, sortOrder] = sort.split(":") as [
    "createdAt" | "amount",
    "asc" | "desc",
  ]

  const history = useFundingHistory({
    page,
    limit: 8,
    sortBy,
    sortOrder,
    enabled: hasSession,
  })
  const stats = useFundingStats(hasSession && isPrivileged)

  if (isPending || !session?.user || !user) {
    return (
      <div className="mx-auto flex min-h-[60vh] w-full max-w-5xl flex-col items-center justify-center gap-3 px-4 text-center">
        <Loader2 className="size-6 animate-spin text-red-500" />
        <p className="text-sm text-muted-foreground">
          {isPending
            ? "Checking your session..."
            : "Redirecting you to sign in..."}
        </p>
      </div>
    )
  }

  const records = history.data?.data ?? []
  const meta = history.data?.meta
  const blocked = user.status === "blocked"

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Badge
            variant="secondary"
            className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-red-600 dark:text-red-300"
          >
            <HandHeart className="size-3.5" />
            Support BloodCare
          </Badge>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Funding & Contributions
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {isPrivileged
              ? "View all verified contributions and funding statistics across the platform."
              : "Your contributions help keep BloodCare running and support blood donation requests."}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <Button
            size="lg"
            disabled={blocked}
            title={blocked ? "Blocked accounts cannot contribute." : undefined}
            onClick={() => setGiveOpen(true)}
            className="h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500 disabled:opacity-60"
          >
            <CreditCard />
            Give Fund
          </Button>
          {blocked ? (
            <p className="text-xs text-muted-foreground">
              Blocked accounts cannot contribute.
            </p>
          ) : null}
        </div>
      </section>

      {isPrivileged ? (
        <section className="space-y-3">
          {stats.error ? (
            <Alert variant="destructive" className="rounded-2xl">
              <AlertTitle>Could not load funding statistics</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>{stats.error}</span>
                <Button variant="outline" size="sm" onClick={stats.refresh}>
                  Try again
                </Button>
              </AlertDescription>
            </Alert>
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <DashboardStatCard
              title="Total Funding"
              value={stats.stats?.totalFunding ?? 0}
              icon={Wallet}
              tone="emerald"
              description="Verified paid contributions across BloodCare"
              loading={stats.loading}
              valueFormatter={(value) => formatCurrency(Number(value))}
            />
            <DashboardStatCard
              title="Successful Transactions"
              value={stats.stats?.successfulTransactions ?? 0}
              icon={ReceiptText}
              tone="blue"
              description="Paid funding records confirmed by Stripe"
              loading={stats.loading}
            />
          </div>
        </section>
      ) : null}

      <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
        <CardHeader className="flex flex-col gap-4 border-b border-border/60 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg font-bold">
              <ReceiptText className="size-5 text-red-500" />
              Funding History
            </CardTitle>
            <CardDescription className="mt-1 text-sm">
              {isPrivileged
                ? "All funding records from donors and volunteers."
                : "Your verified funding contributions."}
              {meta ? ` ${meta.total} record${meta.total === 1 ? "" : "s"}.` : ""}
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={sort}
              onValueChange={(value) => {
                setSort((value ?? "createdAt:desc") as FundingSortValue)
                setPage(1)
              }}
            >
              <SelectTrigger className="h-10! w-44 rounded-xl px-3">
                <SelectValue placeholder="Sort funding" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={history.refresh}
              disabled={history.loading}
              title="Refresh funding history"
              aria-label="Refresh funding history"
              className="size-10 rounded-xl"
            >
              <RefreshCw
                className={history.loading ? "animate-spin" : undefined}
              />
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 px-0 pb-5">
          {history.error ? (
            <div className="px-5 sm:px-6">
              <Alert variant="destructive" className="rounded-2xl">
                <AlertTitle>Could not load funding history</AlertTitle>
                <AlertDescription className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <span>{history.error}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={history.refresh}
                  >
                    Try again
                  </Button>
                </AlertDescription>
              </Alert>
            </div>
          ) : (
            <FundingTable records={records} loading={history.loading} />
          )}

          {meta ? (
            <div className="px-5 sm:px-6">
              <DashboardPagination
                page={meta.page}
                totalPages={Math.max(1, meta.totalPages)}
                total={meta.total}
                onPageChange={setPage}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 text-sm text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
        <p>
          Funding records are added only after Stripe confirms a successful
          payment through a verified webhook. Refreshing this page after
          checkout will show the latest records.
        </p>
      </div>

      <GiveFundDialog open={giveOpen} onOpenChange={setGiveOpen} />
    </div>
  )
}
