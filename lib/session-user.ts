import type { BloodGroup, UserRole, UserStatus } from "@/lib/constants"
import type { User } from "@/lib/types"

type SessionUserShape = {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  role?: unknown
  status?: unknown
  bloodGroup?: unknown
  district?: unknown
  upazila?: unknown
  createdAt?: unknown
  updatedAt?: unknown
}

export function toDashboardUser(raw: SessionUserShape): User {
  return {
    id: raw.id,
    name: raw.name ?? "",
    email: raw.email ?? "",
    image: raw.image ?? null,
    role: (raw.role as UserRole) ?? "donor",
    status: (raw.status as UserStatus) ?? "active",
    bloodGroup: (raw.bloodGroup as BloodGroup) ?? "A+",
    district: typeof raw.district === "string" ? raw.district : "",
    upazila: typeof raw.upazila === "string" ? raw.upazila : "",
    createdAt: raw.createdAt ? String(raw.createdAt) : null,
    updatedAt: raw.updatedAt ? String(raw.updatedAt) : null,
  }
}
