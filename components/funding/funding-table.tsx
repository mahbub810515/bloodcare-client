import { ReceiptText } from "lucide-react"

import { FundingStatusBadge } from "@/components/funding/funding-status-badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatCurrency, formatDate } from "@/lib/format"
import type { FundingRecord } from "@/lib/types"

type FundingTableProps = {
  records: FundingRecord[]
  loading: boolean
}

export function FundingTable({ records, loading }: FundingTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/40 hover:bg-muted/40">
            <TableHead className="min-w-32 pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Date
            </TableHead>
            <TableHead className="min-w-48 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Donor
            </TableHead>
            <TableHead className="min-w-56 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Transaction ID
            </TableHead>
            <TableHead className="min-w-28 text-right text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Amount
            </TableHead>
            <TableHead className="min-w-28 pr-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Status
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell className="py-4 pl-5">
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell className="py-4">
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-44" />
                  </div>
                </TableCell>
                <TableCell className="py-4">
                  <Skeleton className="h-4 w-48" />
                </TableCell>
                <TableCell className="py-4">
                  <Skeleton className="ml-auto h-4 w-16" />
                </TableCell>
                <TableCell className="py-4 pr-5">
                  <Skeleton className="h-6 w-16 rounded-full" />
                </TableCell>
              </TableRow>
            ))
          ) : records.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="px-5 py-16 text-center">
                <div className="flex flex-col items-center gap-2">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                    <ReceiptText className="size-5" />
                  </span>
                  <p className="font-semibold">No funding records yet</p>
                  <p className="max-w-sm text-sm text-muted-foreground">
                    Contributions will appear here after Stripe confirms a
                    successful payment.
                  </p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            records.map((record) => (
              <TableRow key={record.id} className="hover:bg-muted/30">
                <TableCell className="py-4 pl-5 text-sm whitespace-nowrap">
                  {formatDate(record.createdAt)}
                </TableCell>
                <TableCell className="py-4">
                  <p className="max-w-56 truncate text-sm font-semibold">
                    {record.userName || "Unknown donor"}
                  </p>
                  <p className="max-w-56 truncate text-xs text-muted-foreground">
                    {record.userEmail}
                  </p>
                </TableCell>
                <TableCell className="py-4">
                  <code
                    title={record.transactionId}
                    className="block max-w-56 truncate rounded-md bg-muted/60 px-2 py-1 font-mono text-xs text-muted-foreground"
                  >
                    {record.transactionId}
                  </code>
                </TableCell>
                <TableCell className="py-4 text-right text-sm font-bold whitespace-nowrap">
                  {formatCurrency(record.amount)}
                </TableCell>
                <TableCell className="py-4 pr-5">
                  <FundingStatusBadge status={record.paymentStatus} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
