"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Check,
  Eye,
  FileText,
  Pencil,
  Trash2,
  X,
} from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/toast"
import { DeleteConfirmationDialog } from "@/components/dashboard/delete-confirmation-dialog"
import { DonationStatusBadge } from "@/components/dashboard/donation-status-badge"
import {
  deleteDonationRequest,
  updateDonationRequestStatus,
} from "@/lib/actions/donations"
import type { DonationStatus, UserRole } from "@/lib/constants"
import { formatDate, formatTime } from "@/lib/format"
import type { DonationRequest } from "@/lib/types"
import { cn } from "@/lib/utils"

type DonationRequestTableProps = {
  requests: DonationRequest[]
  role: UserRole
  currentUserId: string
  loading?: boolean
  onChanged: () => void
  emptyMessage?: string
}

type StatusTarget = {
  request: DonationRequest
  status: Extract<DonationStatus, "done" | "canceled">
}

export function DonationRequestTable({
  requests,
  role,
  currentUserId,
  loading = false,
  onChanged,
  emptyMessage = "No donation requests found.",
}: DonationRequestTableProps) {
  const [statusTarget, setStatusTarget] = useState<StatusTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DonationRequest | null>(null)

  async function handleStatusChange() {
    if (!statusTarget) return
    try {
      const result = await updateDonationRequestStatus(
        statusTarget.request.id,
        statusTarget.status
      )
      if (!result.success) {
        throw new Error(result.error)
      }
      toast.add({
        title:
          statusTarget.status === "done"
            ? "Request marked as done"
            : "Request canceled",
        description: `The request for ${statusTarget.request.recipientName} was updated.`,
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Could not update request",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
      throw error
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    try {
      const result = await deleteDonationRequest(deleteTarget.id)
      if (!result.success) {
        throw new Error(result.error)
      }
      toast.add({
        title: "Request deleted",
        description: `The request for ${deleteTarget.recipientName} was deleted.`,
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Could not delete request",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
      throw error
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card shadow-sm">
        <Table className="min-w-[980px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Recipient
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                District / Upazila
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Date
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Time
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Blood Group
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Status
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Donor
              </TableHead>
              <TableHead className="px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={`skeleton-${index}`}>
                  {Array.from({ length: 8 }).map((__, cellIndex) => (
                    <TableCell key={cellIndex} className="px-4 py-4">
                      <Skeleton className="h-4 w-full min-w-12" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : requests.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                      <FileText className="size-5" />
                    </span>
                    <p className="text-sm font-medium">{emptyMessage}</p>
                    <p className="text-xs text-muted-foreground">
                      Requests that match this view will appear here.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              requests.map((request) => {
                const isOwner = request.requesterId === currentUserId
                const canManage =
                  role === "admin" || (role === "donor" && isOwner)
                const canChangeStatus =
                  role === "admin" ||
                  role === "volunteer" ||
                  (role === "donor" && isOwner)
                const showDonor = request.status === "inprogress"

                return (
                  <TableRow key={request.id} className="align-middle">
                    <TableCell className="px-4 py-3.5">
                      <p className="font-medium">{request.recipientName}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.hospitalName}
                      </p>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      <p>{request.recipientDistrict}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {request.recipientUpazila}
                      </p>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm whitespace-nowrap">
                      {formatDate(request.donationDate)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm whitespace-nowrap">
                      {formatTime(request.donationTime)}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <span className="inline-flex min-w-11 items-center justify-center rounded-full bg-red-500/10 px-2.5 py-1 text-xs font-bold text-red-600 ring-1 ring-red-500/15 dark:text-red-300">
                        {request.bloodGroup}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <DonationStatusBadge status={request.status} />
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm">
                      {showDonor && request.donorName ? (
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {request.donorName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {request.donorEmail}
                          </p>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1">
                        <Link
                          href={`/dashboard/donation-requests/${request.id}`}
                          aria-label="View donation details"
                          title="View details"
                          className={cn(
                            buttonVariants({ variant: "ghost", size: "icon-sm" }),
                            "rounded-lg"
                          )}
                        >
                          <Eye className="size-4" />
                        </Link>
                        {canManage ? (
                          <Link
                            href={`/dashboard/donation-requests/${request.id}/edit`}
                            aria-label="Edit donation request"
                            title="Edit request"
                            className={cn(
                              buttonVariants({ variant: "ghost", size: "icon-sm" }),
                              "rounded-lg"
                            )}
                          >
                            <Pencil className="size-4" />
                          </Link>
                        ) : null}
                        {canChangeStatus && request.status === "inprogress" ? (
                          <>
                            <Button
                              variant="outline"
                              size="xs"
                              className="rounded-lg border-emerald-500/25 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                              onClick={() =>
                                setStatusTarget({ request, status: "done" })
                              }
                            >
                              <Check className="size-3.5" />
                              Done
                            </Button>
                            <Button
                              variant="outline"
                              size="xs"
                              className="rounded-lg border-rose-500/25 text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                              onClick={() =>
                                setStatusTarget({ request, status: "canceled" })
                              }
                            >
                              <X className="size-3.5" />
                              Cancel
                            </Button>
                          </>
                        ) : null}
                        {canManage ? (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Delete donation request"
                            title="Delete request"
                            className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(request)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <DeleteConfirmationDialog
        open={statusTarget !== null}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null)
        }}
        title={
          statusTarget?.status === "done"
            ? "Mark request as done?"
            : "Cancel this donation request?"
        }
        description={
          statusTarget
            ? statusTarget.status === "done"
              ? `This will mark the donation request for ${statusTarget.request.recipientName} as done.`
              : `This will mark the donation request for ${statusTarget.request.recipientName} as canceled.`
            : ""
        }
        confirmLabel={
          statusTarget?.status === "done" ? "Mark as Done" : "Cancel Request"
        }
        cancelLabel="Keep Request"
        variant={statusTarget?.status === "done" ? "default" : "destructive"}
        onConfirm={handleStatusChange}
      />

      <DeleteConfirmationDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
        title="Delete donation request?"
        description={
          deleteTarget
            ? `This will permanently delete the donation request for ${deleteTarget.recipientName}. This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Request"
        onConfirm={handleDelete}
      />
    </>
  )
}
