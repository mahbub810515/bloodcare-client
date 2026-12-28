import { DonationRequestsExplorer } from "@/components/dashboard/donation-requests-explorer"

export default function MyDonationRequestsPage() {
  return (
    <DonationRequestsExplorer
      scope="mine"
      title="My Donation Requests"
      description="Track every donation request you have created, filter them by status and manage their progress."
      showCreateButton
    />
  )
}
