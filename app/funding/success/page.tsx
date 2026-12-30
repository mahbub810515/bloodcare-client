import type { Metadata } from "next"
import Link from "next/link"
import { CheckCircle2, Clock3, ReceiptText } from "lucide-react"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { confirmFundingSession } from "@/lib/server/funding"
import { isStripeConfigured } from "@/lib/stripe"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment Successful | BloodCare",
}

export default async function FundingSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const params = await searchParams
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id

  let paymentConfirmed = false
  if (sessionId && isStripeConfigured()) {
    try {
      const session = await confirmFundingSession(sessionId)
      paymentConfirmed = session.payment_status === "paid"
    } catch (error) {
      console.error("Failed to confirm funding payment:", error)
    }
  }

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <Card className="w-full max-w-xl rounded-3xl border-emerald-500/20 bg-card/90 py-0 shadow-sm">
          <CardHeader className="items-start gap-3 px-5 pt-7 sm:px-7">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-300">
              <CheckCircle2 className="size-7" />
            </span>
            <CardTitle className="text-2xl font-bold tracking-tight">
              Thank you for your payment
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              {paymentConfirmed
                ? "Your payment is confirmed and has been added to your funding history."
                : "Your Stripe checkout was completed. Once Stripe confirms the payment through its verified webhook, the contribution will be added to your funding history."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-7 sm:px-7">
            {sessionId ? (
              <div className="rounded-2xl border border-border/60 bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  <ReceiptText className="size-3.5" />
                  Checkout session reference
                </p>
                <code className="mt-2 block overflow-x-auto font-mono text-xs">
                  {sessionId}
                </code>
              </div>
            ) : null}

            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-muted-foreground">
              <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-300" />
              <p>
                If the record does not appear immediately, wait a moment and
                refresh your funding history. Webhook confirmation can take a
                few seconds.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/funding"
                className={cn(
                  buttonVariants({ size: "lg" }),
                  "h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 font-semibold text-white hover:from-rose-500 hover:to-red-500"
                )}
              >
                View Funding History
              </Link>
              <Link
                href="/"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 rounded-xl px-5 font-semibold"
                )}
              >
                Back to Home
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  )
}
