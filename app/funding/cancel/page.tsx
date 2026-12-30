import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, XCircle } from "lucide-react"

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
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Payment Canceled | BloodCare",
}

export default function FundingCancelPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
        <Card className="w-full max-w-xl rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
          <CardHeader className="items-start gap-3 px-5 pt-7 sm:px-7">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-red-500/20 dark:text-red-300">
              <XCircle className="size-7" />
            </span>
            <CardTitle className="text-2xl font-bold tracking-tight">
              Payment canceled
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              Your checkout was canceled and no funding record was created. You
              can return to the funding page whenever you are ready to try
              again.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3 px-5 pb-7 sm:px-7">
            <Link
              href="/funding"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-11 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-5 font-semibold text-white hover:from-rose-500 hover:to-red-500"
              )}
            >
              <ArrowLeft />
              Back to Funding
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
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  )
}
