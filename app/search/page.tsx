import type { Metadata } from "next"

import { Footer } from "@/components/footer"
import { Navbar } from "@/components/navbar"
import { DonorSearchContent } from "@/components/search/donor-search-content"

export const metadata: Metadata = {
  title: "Search Donors | BloodCare",
  description:
    "Search registered blood donors in Bangladesh by blood group, district, and upazila.",
}

export default function SearchPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <DonorSearchContent />
      </main>
      <Footer />
    </div>
  )
}
