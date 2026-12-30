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
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { apiSend } from "@/lib/api-client"
import type { BackendResponse } from "@/lib/types"

type CheckoutSession = {
  sessionId: string
  url: string
  amount: number
}

type GiveFundDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function GiveFundDialog({ open, onOpenChange }: GiveFundDialogProps) {
  const [amount, setAmount] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numericAmount = Number(amount)

    if (!amount.trim() || !Number.isFinite(numericAmount)) {
      setError("Please enter a valid amount.")
      return
    }
    if (numericAmount < 1) {
      setError("Amount must be at least $1.")
      return
    }
    if (numericAmount > 1_000_000) {
      setError("Amount must be $1,000,000 or less.")
      return
    }
    if (
      Math.abs(Math.round(numericAmount * 100) - numericAmount * 100) > 1e-6
    ) {
      setError("Amount can have at most 2 decimal places.")
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      const result = await apiSend<BackendResponse<CheckoutSession>>(
        "/api/funding/checkout",
        "POST",
        { amount: numericAmount }
      )
      window.location.assign(result.data.url)
    } catch (submitError) {
      const message =
        submitError instanceof Error
          ? submitError.message
          : "Could not start checkout. Please try again."
      setError(message)
      toast.add({
        title: "Could not start checkout",
        description: message,
      })
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Give Fund</DialogTitle>
          <DialogDescription>
            Contribute to BloodCare. You will be redirected to Stripe&apos;s
            secure checkout to complete your payment.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Field>
            <FieldLabel htmlFor="funding-amount">Amount (USD)</FieldLabel>
            <Input
              id="funding-amount"
              name="amount"
              type="number"
              inputMode="decimal"
              min="1"
              max="1000000"
              step="0.01"
              placeholder="25.00"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value)
                if (error) setError(null)
              }}
              disabled={submitting}
              aria-invalid={Boolean(error)}
              className="h-11 rounded-xl"
            />
            {error ? (
              <FieldError>{error}</FieldError>
            ) : (
              <FieldDescription>
                Minimum $1. Payments are verified securely through Stripe.
              </FieldDescription>
            )}
          </Field>

          <div className="flex flex-wrap gap-2">
            {[10, 25, 50, 100].map((preset) => (
              <Button
                key={preset}
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={() => {
                  setAmount(String(preset))
                  setError(null)
                }}
                className="h-9 rounded-xl"
              >
                ${preset}
              </Button>
            ))}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-gradient-to-r from-rose-600 to-red-600 font-semibold text-white hover:from-rose-500 hover:to-red-500"
            >
              {submitting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <HeartHandshake />
              )}
              {submitting ? "Redirecting..." : "Continue to Payment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
