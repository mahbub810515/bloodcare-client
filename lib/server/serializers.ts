import type { ObjectId } from "mongodb"

import {
  BLOOD_GROUPS,
  USER_ROLES,
  USER_STATUSES,
  type BloodGroup,
  type UserRole,
  type UserStatus,
} from "@/lib/constants"
import type { User } from "@/lib/types"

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

function toIso(value: Date | string | null | undefined): string | null {
  if (value instanceof Date) return value.toISOString()
  if (typeof value === "string") return value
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
