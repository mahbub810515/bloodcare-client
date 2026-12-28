import type {
  BloodGroup,
  DonationStatus,
  UserRole,
  UserStatus,
} from "@/lib/constants"

export type User = {
  id: string
  name: string
  email: string
  image: string | null
  role: UserRole
  status: UserStatus
  bloodGroup: BloodGroup
  district: string
  upazila: string
  createdAt: string | null
  updatedAt: string | null
}

export type DonationRequest = {
  id: string
  requesterId: string
  requesterName: string
  requesterEmail: string
  recipientName: string
  recipientDistrict: string
  recipientUpazila: string
  hospitalName: string
  address: string
  bloodGroup: BloodGroup
  donationDate: string
  donationTime: string
  message: string
  status: DonationStatus
  donorId: string | null
  donorName: string | null
  donorEmail: string | null
  createdAt: string | null
  updatedAt: string | null
}

export type DonationRequestsPage = {
  data: DonationRequest[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type DashboardStats = {
  totalDonors: number
  totalFunding: number
  totalRequests: number
}

export type DonationRequestPayload = {
  recipientName: string
  recipientDistrict: string
  recipientUpazila: string
  hospitalName: string
  address: string
  bloodGroup: BloodGroup
  donationDate: string
  donationTime: string
  message: string
}

export type ProfilePayload = {
  name: string
  image?: string | null
  bloodGroup: BloodGroup
  district: string
  upazila: string
}

export type ApiResponse<T> = {
  data: T
  message?: string
}
