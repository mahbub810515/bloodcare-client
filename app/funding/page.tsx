import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { FundingContent } from "@/components/funding/funding-content"

export const metadata: Metadata = {
  title: "Funding | BloodCare",
  description:
    "Support BloodCare and review verified funding contributions and history.",
}

export default function FundingPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <FundingContent />
      </main>
      <Footer />
    </div>
  )
}
