"use client"

import { useState } from "react"
import {
  Ban,
  MoreHorizontal,
  ShieldCheck,
  UserCheck,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"
import { DeleteConfirmationDialog } from "@/components/dashboard/delete-confirmation-dialog"
import { updateUserAccount } from "@/lib/actions/users"
import type { UserRole, UserStatus } from "@/lib/constants"
import { getInitials } from "@/lib/format"
import type { User } from "@/lib/types"
import { cn } from "@/lib/utils"

type UserManagementTableProps = {
  users: User[]
  currentUserId: string
  loading?: boolean
  onChanged: () => void
}

type PendingAction = {
  user: User
  body: { role?: UserRole; status?: UserStatus }
  title: string
  description: string
  confirmLabel: string
  variant: "destructive" | "default"
}

export function UserManagementTable({
  users,
  currentUserId,
  loading = false,
  onChanged,
}: UserManagementTableProps) {
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)

  async function handleConfirm() {
    if (!pendingAction) return
    try {
      const result = await updateUserAccount(
        pendingAction.user.id,
        pendingAction.body
      )
      if (!result.success) {
        throw new Error(result.error)
      }
      toast.add({
        title: "User updated",
        description: `${pendingAction.user.name}'s account was updated successfully.`,
      })
      onChanged()
    } catch (error) {
      toast.add({
        title: "Could not update user",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
      throw error
    }
  }

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-border/60 bg-card shadow-sm">
        <Table className="min-w-[820px]">
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Avatar
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Name
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Email
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Role
              </TableHead>
              <TableHead className="px-4 py-3 text-xs font-semibold tracking-wide uppercase">
                Status
              </TableHead>
              <TableHead className="px-4 py-3 text-right text-xs font-semibold tracking-wide uppercase">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <TableRow key={`user-skeleton-${index}`}>
                  {Array.from({ length: 6 }).map((__, cellIndex) => (
                    <TableCell key={cellIndex} className="px-4 py-4">
                      <Skeleton className="h-4 w-full min-w-12" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="px-4 py-14 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                      <UserCheck className="size-5" />
                    </span>
                    <p className="text-sm font-medium">No users found</p>
                    <p className="text-xs text-muted-foreground">
                      Try changing the status filter to see more accounts.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => {
                const isSelf = user.id === currentUserId
                const isBlocked = user.status === "blocked"
                const canPromoteToVolunteer = user.role === "donor"
                const canPromoteToAdmin =
                  user.role === "donor" || user.role === "volunteer"

                return (
                  <TableRow key={user.id}>
                    <TableCell className="px-4 py-3.5">
                      <Avatar className="size-10 ring-2 ring-red-500/15 ring-offset-2 ring-offset-card">
                        {user.image ? (
                          <AvatarImage src={user.image} alt={user.name} />
                        ) : null}
                        <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 text-xs font-semibold text-white">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <p className="font-medium">{user.name || "Unnamed user"}</p>
                      {isSelf ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          This is you
                        </p>
                      ) : null}
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-sm text-muted-foreground">
                      {user.email}
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "rounded-full capitalize",
                          user.role === "admin" &&
                            "bg-red-500/10 text-red-600 dark:text-red-300",
                          user.role === "volunteer" &&
                            "bg-sky-500/10 text-sky-700 dark:text-sky-300"
                        )}
                      >
                        {user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3.5">
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full",
                          isBlocked
                            ? "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                            : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        )}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {isBlocked ? "Blocked" : "Active"}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-3.5 text-right">
                      {isSelf ? (
                        <span className="text-xs text-muted-foreground">—</span>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            aria-label={`Actions for ${user.name}`}
                            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-52 rounded-xl p-1.5"
                          >
                            <DropdownMenuLabel>Manage user</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            {isBlocked ? (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  setPendingAction({
                                    user,
                                    body: { status: "active" },
                                    title: "Unblock this user?",
                                    description: `${user.name} will be able to create donation requests again.`,
                                    confirmLabel: "Unblock User",
                                    variant: "default",
                                  })
                                }
                              >
                                <UserCheck />
                                Unblock User
                              </DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem
                                variant="destructive"
                                className="cursor-pointer"
                                onClick={() =>
                                  setPendingAction({
                                    user,
                                    body: { status: "blocked" },
                                    title: "Block this user?",
                                    description: `${user.name} will no longer be able to create donation requests.`,
                                    confirmLabel: "Block User",
                                    variant: "destructive",
                                  })
                                }
                              >
                                <Ban />
                                Block User
                              </DropdownMenuItem>
                            )}
                            {canPromoteToVolunteer ? (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  setPendingAction({
                                    user,
                                    body: { role: "volunteer" },
                                    title: "Make this user a volunteer?",
                                    description: `${user.name} will be able to view all donation requests and update their status.`,
                                    confirmLabel: "Make Volunteer",
                                    variant: "default",
                                  })
                                }
                              >
                                <UserCheck />
                                Make Volunteer
                              </DropdownMenuItem>
                            ) : null}
                            {canPromoteToAdmin ? (
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onClick={() =>
                                  setPendingAction({
                                    user,
                                    body: { role: "admin" },
                                    title: "Make this user an admin?",
                                    description: `${user.name} will gain full access to manage users and all donation requests.`,
                                    confirmLabel: "Make Admin",
                                    variant: "destructive",
                                  })
                                }
                              >
                                <ShieldCheck />
                                Make Admin
                              </DropdownMenuItem>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      <DeleteConfirmationDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null)
        }}
        title={pendingAction?.title ?? ""}
        description={pendingAction?.description ?? ""}
        confirmLabel={pendingAction?.confirmLabel}
        variant={pendingAction?.variant ?? "default"}
        onConfirm={handleConfirm}
      />
    </>
  )
}
