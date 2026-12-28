import { DonationRequestsExplorer } from "@/components/dashboard/donation-requests-explorer"

export default function AllBloodDonationRequestsPage() {
  return (
    <DonationRequestsExplorer
      scope="all"
      title="All Blood Donation Requests"
      description="Review every donation request across BloodCare, filter by status and update requests that are in progress."
    />
  )
}
