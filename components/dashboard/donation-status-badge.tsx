import { Badge } from "@/components/ui/badge"
import type { DonationStatus } from "@/lib/constants"
import { cn } from "@/lib/utils"

const statusStyles: Record<DonationStatus, string> = {
  pending:
    "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  inprogress:
    "border-sky-500/25 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  done: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  canceled:
    "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300",
}

const statusLabels: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
}

export function DonationStatusBadge({ status }: { status: DonationStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("rounded-full px-2.5", statusStyles[status])}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </Badge>
  )
}
