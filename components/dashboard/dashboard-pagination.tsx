"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

type DashboardPaginationProps = {
  page: number
  totalPages: number
  total?: number
  onPageChange: (page: number) => void
}

export function DashboardPagination({
  page,
  totalPages,
  total,
  onPageChange,
}: DashboardPaginationProps) {
  if (totalPages <= 1 && !total) return null

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-border/60 px-1 pt-4 sm:flex-row">
      <p className="text-xs text-muted-foreground">
        Page {page} of {totalPages}
        {typeof total === "number" ? ` · ${total} total` : ""}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="size-4" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="rounded-lg"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  )
}
