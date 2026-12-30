import { CheckCircle2, Clock, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import type { PaymentStatus } from "@/lib/constants"

const statusStyles: Record<string, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
  success: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
  succeeded: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300",
  pending: "bg-amber-500/10 text-amber-700 ring-amber-500/20 dark:text-amber-300",
  failed: "bg-red-500/10 text-red-700 ring-red-500/20 dark:text-red-300",
}

const statusLabels: Record<string, string> = {
  paid: "Paid",
  success: "Success",
  succeeded: "Succeeded",
  pending: "Pending",
  failed: "Failed",
}

export function FundingStatusBadge({ status }: { status: PaymentStatus }) {
  const Icon =
    status === "paid" || status === "success"
      ? CheckCircle2
      : status === "failed"
        ? XCircle
        : Clock

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1",
        statusStyles[status] ?? statusStyles.pending
      )}
    >
      <Icon className="size-3.5" />
      {statusLabels[status] ?? status}
    </span>
  )
}
