import type { ObjectId } from "mongodb"

import {
  BLOOD_GROUPS,
  DONATION_STATUSES,
  USER_ROLES,
  USER_STATUSES,
  type BloodGroup,
  type DonationStatus,
  type UserRole,
  type UserStatus,
} from "@/lib/constants"
import type { DonationRequest, PublicDonor, User } from "@/lib/types"

export type UserDocument = {
  _id: ObjectId
  name?: string
  email?: string
  image?: string | null
  role?: string
  status?: string
  bloodGroup?: string
  district?: string
  upazila?: string
  createdAt?: Date | string
  updatedAt?: Date | string
}

export type DonationRequestDocument = {
  _id: ObjectId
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
  createdAt?: Date | string
  updatedAt?: Date | string
}

function toIso(value: Date | string | null | undefined): string | null {
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "string") return value
  return null
}

function normalizeRole(value: unknown): UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value)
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

export function serializeUser(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    name: doc.name ?? "",
    email: doc.email ?? "",
    image: doc.image ?? null,
    role: normalizeRole(doc.role),
    status: normalizeStatus(doc.status),
    bloodGroup: normalizeBloodGroup(doc.bloodGroup),
    district: doc.district ?? "",
    upazila: doc.upazila ?? "",
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  }
}

export function serializePublicDonor(doc: UserDocument): PublicDonor {
  return {
    id: doc._id.toString(),
    name: doc.name ?? "",
    image: doc.image ?? null,
    bloodGroup: normalizeBloodGroup(doc.bloodGroup),
    district: doc.district ?? "",
    upazila: doc.upazila ?? "",
    available: normalizeStatus(doc.status) === "active",
  }
}

export function serializeDonationRequest(doc: DonationRequestDocument): DonationRequest {
  return {
    id: doc._id.toString(),
    requesterId: doc.requesterId ?? "",
    requesterName: doc.requesterName ?? "",
    requesterEmail: doc.requesterEmail ?? "",
    recipientName: doc.recipientName ?? "",
    recipientDistrict: doc.recipientDistrict ?? "",
    recipientUpazila: doc.recipientUpazila ?? "",
    hospitalName: doc.hospitalName ?? "",
    address: doc.address ?? "",
    bloodGroup: normalizeBloodGroup(doc.bloodGroup),
    donationDate: doc.donationDate ?? "",
    donationTime: doc.donationTime ?? "",
    message: doc.message ?? "",
    status: normalizeDonationStatus(doc.status),
    donorId: doc.donorId ?? null,
    donorName: doc.donorName ?? null,
    donorEmail: doc.donorEmail ?? null,
    createdAt: toIso(doc.createdAt),
    updatedAt: toIso(doc.updatedAt),
  }
}
