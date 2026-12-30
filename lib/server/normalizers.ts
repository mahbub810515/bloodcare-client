import {
  BLOOD_GROUPS,
  DONATION_STATUSES,
  USER_ROLES,
  USER_STATUSES,
  type BloodGroup,
  type DonationStatus,
  type PaymentStatus,
  type UserRole,
  type UserStatus,
} from "@/lib/constants"
import type {
  DonationRequest,
  FundingRecord,
  PublicDonationRequest,
  PublicDonor,
  User,
} from "@/lib/types"

export type RawUser = {
  id?: string
  _id?: string
  name?: string
  email?: string
  image?: string | null
  role?: string
  status?: string
  bloodGroup?: string
  district?: string
  upazila?: string
  createdAt?: string | null
  updatedAt?: string | null
}

export type RawDonation = {
  id?: string
  _id?: string
  requesterId?: string
  requesterName?: string
  requesterEmail?: string
  recipientName?: string
  recipientDistrict?: string
  recipientUpazila?: string
  hospitalName?: string
  address?: string
  bloodGroup?: string
  donationDate?: string
  donationTime?: string
  message?: string
  status?: string
  donorId?: string | null
  donorName?: string | null
  donorEmail?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}

export type RawDonor = {
  id?: string
  _id?: string
  name?: string
  image?: string | null
  bloodGroup?: string
  district?: string
  upazila?: string
}

export type RawFunding = {
  id?: string
  _id?: string
  userId?: string
  userName?: string
  userEmail?: string
  amount?: number
  transactionId?: string
  paymentStatus?: string
  createdAt?: string | null
}

function toIso(value: unknown): string | null {
  if (typeof value === "string") return value
  if (value instanceof Date) return value.toISOString()
  return null
}

function normalizeRole(value: unknown): UserRole {
  return typeof value === "string" &&
    (USER_ROLES as readonly string[]).includes(value)
    ? (value as UserRole)
    : "donor"
}

function normalizeStatus(value: unknown): UserStatus {
  return typeof value === "string" &&
    (USER_STATUSES as readonly string[]).includes(value)
    ? (value as UserStatus)
    : "active"
}

function normalizeBloodGroup(value: unknown): BloodGroup {
  return typeof value === "string" &&
    (BLOOD_GROUPS as readonly string[]).includes(value)
    ? (value as BloodGroup)
    : "A+"
}

function normalizeDonationStatus(value: unknown): DonationStatus {
  return typeof value === "string" &&
    (DONATION_STATUSES as readonly string[]).includes(value)
    ? (value as DonationStatus)
    : "pending"
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  if (value === "paid" || value === "failed" || value === "success") {
    return value
  }
  if (value === "succeeded") return "success"
  return "pending"
}

export function toUser(raw: RawUser): User {
  return {
    id: raw.id ?? raw._id ?? "",
    name: raw.name ?? "",
    email: raw.email ?? "",
    image: raw.image ?? null,
    role: normalizeRole(raw.role),
    status: normalizeStatus(raw.status),
    bloodGroup: normalizeBloodGroup(raw.bloodGroup),
    district: raw.district ?? "",
    upazila: raw.upazila ?? "",
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  }
}

export function toDonation(raw: RawDonation): DonationRequest {
  return {
    id: raw.id ?? raw._id ?? "",
    requesterId: raw.requesterId ?? "",
    requesterName: raw.requesterName ?? "",
    requesterEmail: raw.requesterEmail ?? "",
    recipientName: raw.recipientName ?? "",
    recipientDistrict: raw.recipientDistrict ?? "",
    recipientUpazila: raw.recipientUpazila ?? "",
    hospitalName: raw.hospitalName ?? "",
    address: raw.address ?? "",
    bloodGroup: normalizeBloodGroup(raw.bloodGroup),
    donationDate: raw.donationDate ?? "",
    donationTime: raw.donationTime ?? "",
    message: raw.message ?? "",
    status: normalizeDonationStatus(raw.status),
    donorId: raw.donorId ?? null,
    donorName: raw.donorName ?? null,
    donorEmail: raw.donorEmail ?? null,
    createdAt: toIso(raw.createdAt),
    updatedAt: toIso(raw.updatedAt),
  }
}

export function toPublicDonation(raw: RawDonation): PublicDonationRequest {
  const donation = toDonation(raw)
  return {
    id: donation.id,
    recipientName: donation.recipientName,
    recipientDistrict: donation.recipientDistrict,
    recipientUpazila: donation.recipientUpazila,
    hospitalName: donation.hospitalName,
    address: donation.address,
    bloodGroup: donation.bloodGroup,
    donationDate: donation.donationDate,
    donationTime: donation.donationTime,
    message: donation.message,
    status: donation.status,
    createdAt: donation.createdAt,
    updatedAt: donation.updatedAt,
  }
}

export function toPublicDonor(raw: RawDonor): PublicDonor {
  return {
    id: raw.id ?? raw._id ?? "",
    name: raw.name ?? "",
    image: raw.image ?? null,
    bloodGroup: normalizeBloodGroup(raw.bloodGroup),
    district: raw.district ?? "",
    upazila: raw.upazila ?? "",
    available: true,
  }
}

export function toFundingRecord(raw: RawFunding): FundingRecord {
  const id = raw.id ?? raw._id ?? ""
  return {
    id,
    userId: raw.userId ?? "",
    userName: raw.userName ?? "",
    userEmail: raw.userEmail ?? "",
    amount: typeof raw.amount === "number" ? raw.amount : 0,
    transactionId: raw.transactionId ?? "",
    paymentStatus: normalizePaymentStatus(raw.paymentStatus),
    createdAt: toIso(raw.createdAt),
  }
}
