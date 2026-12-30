import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { PublicDonationRequestsContent } from "@/components/donations/public-donation-requests-content"

export const metadata: Metadata = {
  title: "Donation Requests | BloodCare",
  description:
    "Browse pending blood donation requests and help patients in your community.",
}

export default function DonationRequestsPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <PublicDonationRequestsContent />
      </main>
      <Footer />
    </div>
  )
}
