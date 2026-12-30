import type {
  BloodGroup,
  DonationStatus,
  PaymentStatus,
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
  totalFundingTransactions: number
  totalRequests: number
}

export type PublicDonationRequest = {
  id: string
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
  createdAt: string | null
  updatedAt: string | null
}

export type FundingRecord = {
  id: string
  _id?: string
  userId: string
  userName: string
  userEmail: string
  amount: number
  transactionId: string
  paymentStatus: PaymentStatus
  createdAt: string | null
}

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  totalPages: number
}

export type FundingPage = {
  data: FundingRecord[]
  meta: PaginationMeta
}

export type FundingStats = {
  totalFunding: number
  successfulTransactions: number
}

export type BackendResponse<T> = {
  success: boolean
  message: string
  data: T
  meta: Record<string, unknown>
}

export type BackendPageResponse<T> = {
  success: boolean
  message: string
  data: T[]
  meta: PaginationMeta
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

export type DonorSearchFilters = {
  bloodGroup: BloodGroup
  district: string
  upazila: string
}

export type PublicDonor = {
  id: string
  name: string
  image: string | null
  bloodGroup: BloodGroup
  district: string
  upazila: string
  available: boolean
}

export type DonorSearchResponse = {
  data: PublicDonor[]
  total: number
}

export type ChatRole = "user" | "assistant"

export type ChatMessage = {
  role: ChatRole
  content: string
}

export type ChatbotRequest = {
  messages: ChatMessage[]
}

export type ChatbotResponse = {
  data: {
    reply: string
  }
}

export type ActionFieldError = {
  field: string
  message: string
}

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false
      error: string
      status: number
      fieldErrors?: ActionFieldError[]
    }
