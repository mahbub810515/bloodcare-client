"use client"

import { useState } from "react"
import { HeartHandshake, Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { backendAuthSend } from "@/lib/backend-api"
import type { BackendResponse, DonationRequest } from "@/lib/types"

type DonateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  request: DonationRequest
  donorName: string
  donorEmail: string
  onDonated: () => void
}

export function DonateDialog({
  open,
  onOpenChange,
  request,
  donorName,
  donorEmail,
  onDonated,
}: DonateDialogProps) {
  const [submitting, setSubmitting] = useState(false)

  async function handleConfirm() {
    setSubmitting(true)
    try {
      await backendAuthSend<BackendResponse<DonationRequest>>(
        `/donations/${request.id}/donate`,
        "PATCH"
      )
      toast.add({
        title: "Thank you for donating!",
        description: `The request for ${request.recipientName} is now in progress.`,
      })
      onOpenChange(false)
      onDonated()
    } catch (error) {
      toast.add({
        title: "Could not confirm donation",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Donate for {request.recipientName}</DialogTitle>
          <DialogDescription>
            Confirm your donor details. The request status will change from
            pending to in progress.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-1">
          <Field>
            <FieldLabel htmlFor="public-donate-name">Donor name</FieldLabel>
            <Input
              id="public-donate-name"
              value={donorName}
              readOnly
              disabled
              className="h-11 rounded-xl bg-muted/40"
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="public-donate-email">Donor email</FieldLabel>
            <Input
              id="public-donate-email"
              type="email"
              value={donorEmail}
              readOnly
              disabled
              className="h-11 rounded-xl bg-muted/40"
            />
            <FieldDescription>
              Your account details are used as the donor contact.
            </FieldDescription>
          </Field>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={submitting}
            className="bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white hover:from-rose-500 hover:to-red-500"
          >
            {submitting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <HeartHandshake />
            )}
            {submitting ? "Confirming..." : "Confirm Donation"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
