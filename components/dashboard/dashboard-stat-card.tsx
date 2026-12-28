import type { LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

type DashboardStatCardProps = {
  title: string
  value: number | string
  icon: LucideIcon
  description?: string
  loading?: boolean
  tone?: "red" | "emerald" | "blue"
  valueFormatter?: (value: number | string) => string
}

const toneClasses: Record<
  NonNullable<DashboardStatCardProps["tone"]>,
  string
> = {
  red: "bg-red-500/10 text-red-600 ring-red-500/15 dark:text-red-300",
  emerald:
    "bg-emerald-500/10 text-emerald-600 ring-emerald-500/15 dark:text-emerald-300",
  blue: "bg-sky-500/10 text-sky-600 ring-sky-500/15 dark:text-sky-300",
}

export function DashboardStatCard({
  title,
  value,
  icon: Icon,
  description,
  loading = false,
  tone = "red",
  valueFormatter,
}: DashboardStatCardProps) {
  return (
    <Card className="group relative h-full overflow-hidden rounded-3xl border border-border/60 bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md motion-reduce:transform-none">
      <div className="pointer-events-none absolute -top-16 -right-16 size-32 rounded-full bg-red-500/5 blur-2xl" />
      <CardContent className="relative flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {title}
            </p>
            {loading ? (
              <Skeleton className="mt-3 h-9 w-24" />
            ) : (
              <p className="mt-2 text-3xl font-bold tracking-tight">
                {valueFormatter ? valueFormatter(value) : value}
              </p>
            )}
            {description ? (
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          <span
            className={cn(
              "flex size-11 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105",
              toneClasses[tone]
            )}
          >
            <Icon className="size-5" />
          </span>
        </div>
      </CardContent>
    </Card>
  )
}
