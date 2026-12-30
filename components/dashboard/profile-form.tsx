"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import {
  Building2,
  Camera,
  Droplet,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Save,
  UserRound,
  X,
} from "lucide-react"

import districts from "@/data/districts.json"
import upazilas from "@/data/upazilas.json"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import { unwrapAction } from "@/lib/action-result"
import { updateCurrentUser } from "@/lib/actions/users"
import { useSession } from "@/lib/auth-client"
import { BLOOD_GROUPS } from "@/lib/constants"
import { getInitials } from "@/lib/format"
import { uploadToImgBB } from "@/lib/imgbb"
import type { User } from "@/lib/types"
import { validateProfilePayload } from "@/lib/validation"
import { cn } from "@/lib/utils"

type ProfileFormProps = {
  user: User
}

const fieldHeight = "h-11 rounded-xl"

export function ProfileForm({ user }: ProfileFormProps) {
  const router = useRouter()
  const { refetch } = useSession()
  const [currentUser, setCurrentUser] = useState<User>(user)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState(user.name)
  const [bloodGroup, setBloodGroup] = useState<string | null>(user.bloodGroup)
  const [district, setDistrict] = useState<string | null>(user.district)
  const [upazila, setUpazila] = useState<string | null>(user.upazila)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const selectedDistrict = districts.find((item) => item.name === district)
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : []

  function resetFields(source: User) {
    setName(source.name)
    setBloodGroup(source.bloodGroup)
    setDistrict(source.district)
    setUpazila(source.upazila)
    setAvatarFile(null)
    setAvatarPreview(null)
  }

  function startEditing() {
    resetFields(currentUser)
    setEditing(true)
  }

  function cancelEditing() {
    resetFields(currentUser)
    setEditing(false)
  }

  function handleDistrictChange(value: string | null) {
    setDistrict(value)
    setUpazila(null)
  }

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      setAvatarFile(null)
      setAvatarPreview(null)
      return
    }
    if (!file.type.startsWith("image/")) {
      toast.add({
        title: "Invalid image",
        description: "Please choose a PNG, JPG or WEBP image.",
      })
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.add({
        title: "Image too large",
        description: "Avatar image must be smaller than 5 MB.",
      })
      return
    }

    setAvatarFile(file)
    const reader = new FileReader()
    reader.onload = () => {
      setAvatarPreview(typeof reader.result === "string" ? reader.result : null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const validation = validateProfilePayload({
      name,
      bloodGroup: bloodGroup ?? "",
      district: district ?? "",
      upazila: upazila ?? "",
    })
    if (validation.error || !validation.data) {
      toast.add({
        title: "Please check the form",
        description: validation.error || "Some fields are invalid.",
      })
      return
    }

    setSaving(true)
    try {
      const imageUrl = avatarFile
        ? await uploadToImgBB(avatarFile)
        : currentUser.image

      const updated = unwrapAction(
        await updateCurrentUser({
          ...validation.data,
          image: imageUrl ?? null,
        })
      )

      setCurrentUser(updated)
      resetFields(updated)
      setEditing(false)
      toast.add({
        title: "Profile updated",
        description: "Your profile information was saved successfully.",
      })
      router.refresh()
      await refetch()
    } catch (error) {
      toast.add({
        title: "Could not update profile",
        description:
          error instanceof Error ? error.message : "Please try again.",
      })
    } finally {
      setSaving(false)
    }
  }

  const avatarSrc = avatarPreview ?? currentUser.image
  const readOnlyFieldClass = cn(fieldHeight, "bg-muted/40")

  return (
    <Card className="rounded-3xl border-border/60 bg-card/90 py-0 shadow-sm">
      <CardHeader className="gap-3 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="rounded-full border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-300"
            >
              <UserRound className="size-3.5" />
              Profile
            </Badge>
            <Badge variant="outline" className="rounded-full capitalize">
              {currentUser.role}
            </Badge>
            {currentUser.status === "blocked" ? (
              <Badge variant="destructive" className="rounded-full">
                Blocked
              </Badge>
            ) : null}
          </div>
          <CardTitle className="text-xl font-bold tracking-tight sm:text-2xl">
            Your account information
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-muted-foreground">
            {editing
              ? "Update your details and save your changes."
              : "View your profile details. Click Edit to make changes."}
          </CardDescription>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {editing ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={cancelEditing}
                disabled={saving}
                className="h-10 rounded-xl"
              >
                <X />
                Cancel
              </Button>
              <Button
                type="submit"
                form="profile-form"
                disabled={saving}
                className="h-10 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
              >
                {saving ? <Loader2 className="animate-spin" /> : <Save />}
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={startEditing}
              className="h-10 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 px-4 font-semibold text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
            >
              <Pencil />
              Edit Profile
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="px-5 py-6 sm:px-7 sm:py-7">
        <form
          id="profile-form"
          onSubmit={handleSave}
          noValidate
          className="space-y-6"
        >
          <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-muted/30 p-4 sm:flex-row sm:items-center">
            <Avatar className="size-20 ring-2 ring-red-500/20 ring-offset-2 ring-offset-card">
              {avatarSrc ? (
                <AvatarImage src={avatarSrc} alt={currentUser.name} />
              ) : null}
              <AvatarFallback className="bg-gradient-to-br from-rose-500 to-red-600 text-xl font-semibold text-white">
                {getInitials(currentUser.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">Profile photo</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                PNG, JPG or WEBP, up to 5 MB. Uploaded securely through ImgBB.
              </p>
              {editing ? (
                <label
                  htmlFor="profile-avatar"
                  className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold shadow-sm transition-colors hover:border-red-500/30 hover:bg-red-500/5"
                >
                  <Camera className="size-4 text-red-500" />
                  {avatarFile ? "Change selected image" : "Choose new photo"}
                  <input
                    id="profile-avatar"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                </label>
              ) : null}
            </div>
          </div>

          <FieldGroup className="gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
                <Input
                  id="profile-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  disabled={!editing}
                  readOnly={!editing}
                  maxLength={80}
                  className={editing ? fieldHeight : readOnlyFieldClass}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-email">Email</FieldLabel>
                <Input
                  id="profile-email"
                  type="email"
                  value={currentUser.email}
                  disabled
                  readOnly
                  className={readOnlyFieldClass}
                />
                <FieldDescription>
                  Email is linked to your login and cannot be changed here.
                </FieldDescription>
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="profile-blood-group">
                  Blood group
                </FieldLabel>
                <Select
                  value={bloodGroup}
                  onValueChange={setBloodGroup}
                  disabled={!editing}
                >
                  <SelectTrigger
                    id="profile-blood-group"
                    className={cn(
                      "h-11! w-full! rounded-xl px-3",
                      !editing && "bg-muted/40"
                    )}
                  >
                    <Droplet className="size-4 text-red-500" />
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-district">District</FieldLabel>
                <Select
                  value={district}
                  onValueChange={handleDistrictChange}
                  disabled={!editing}
                >
                  <SelectTrigger
                    id="profile-district"
                    className={cn(
                      "h-11! w-full! rounded-xl px-3",
                      !editing && "bg-muted/40"
                    )}
                  >
                    <MapPin className="size-4 text-red-500" />
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="profile-upazila">Upazila</FieldLabel>
                <Select
                  value={upazila}
                  onValueChange={setUpazila}
                  disabled={!editing || !district}
                >
                  <SelectTrigger
                    id="profile-upazila"
                    className={cn(
                      "h-11! w-full! rounded-xl px-3",
                      (!editing || !district) && "bg-muted/40"
                    )}
                  >
                    <Building2 className="size-4 text-red-500" />
                    <SelectValue
                      placeholder={
                        district ? "Select upazila" : "Select district first"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {districtUpazilas.map((item) => (
                      <SelectItem key={item.id} value={item.name}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-muted/30 p-4 text-xs leading-relaxed text-muted-foreground">
              <Mail className="mt-0.5 size-4 shrink-0 text-red-500" />
              <p>
                Need to change your email or account role? Email support or ask
                an administrator to update your role from the dashboard.
              </p>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
