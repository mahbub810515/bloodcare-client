import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { PublicDonationRequestDetails } from "@/components/donations/public-donation-request-details"

export const metadata: Metadata = {
  title: "Donation Request Details | BloodCare",
  description:
    "Review full donation request details and confirm your donation.",
}

export default function DonationRequestDetailsPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <PublicDonationRequestDetails />
      </main>
      <Footer />
    </div>
  )
}
