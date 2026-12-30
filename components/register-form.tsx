"use client"

import { useState } from "react"
import {
  Building2,
  Droplet,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Upload,
  User,
  UserPlus,
} from "lucide-react"

import districts from "@/data/districts.json"
import upazilas from "@/data/upazilas.json"
import { cn } from "@/lib/utils"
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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { authClient } from "@/lib/auth-client"
import { clearAuthToken } from "@/lib/auth-token"
import { useRouter } from "next/navigation"
import { uploadToImgBB } from "@/lib/imgbb"
import { toast } from "./ui/toast"
import { success } from "better-auth"

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]

const fieldHeight = "h-11 rounded-xl"

export function RegisterForm() {
  const [bloodGroup, setBloodGroup] = useState<string | null>(null)
  const [district, setDistrict] = useState<string | null>(null)
  const [upazila, setUpazila] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarName, setAvatarName] = useState("")
  const router = useRouter();

  const selectedDistrict = districts.find((item) => item.name === district)
  const districtUpazilas = selectedDistrict
    ? upazilas.filter((item) => item.district_id === selectedDistrict.id)
    : []

  function handleDistrictChange(value: string | null) {
    setDistrict(value)
    setUpazila(null)
  }

  function handleAvatarChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) {
      setAvatarPreview(null)
      setAvatarName("")
      return
    }

    setAvatarName(file.name)
    const reader = new FileReader()
    reader.onload = () => {
      setAvatarPreview(typeof reader.result === "string" ? reader.result : null)
    }
    reader.readAsDataURL(file)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const formValues = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      avatar: formData.get("avatar") as File | null,
      bloodGroup: String(formData.get("bloodGroup") ?? ""),
      district: String(formData.get("district") ?? ""),
      upazila: String(formData.get("upazila") ?? ""),
      password: String(formData.get("password") ?? ""),
      confirm_password: String(formData.get("confirm_password") ?? ""),
    };

    try {
      // 1. Validate password
      if (formValues.password !== formValues.confirm_password) {
        console.error("Passwords do not match!");
        return;
      }

      // 2. Validate avatar
      if (!formValues.avatar || formValues.avatar.size === 0) {
        console.error("Please upload your avatar!");
        return;
      }

      // 3. Upload avatar to ImageBB
      const imgUrl = await uploadToImgBB(formValues.avatar);


      // 4. Register user using Better Auth
      const { data: result, error } = await authClient.signUp.email({
        name: formValues.name.trim(),
        email: formValues.email.trim().toLowerCase(),
        password: formValues.password,
        image: imgUrl,

        // Additional fields configured in Better Auth
        bloodGroup: formValues.bloodGroup,
        district: formValues.district,
        upazila: formValues.upazila,

        callbackURL: "/",
      });

      // 5. Handle errors
      if (error) {
        toast.add({
          title: "Registration failed!",
          description: "Registration failed! please try again",
        })
        return;
      }

      clearAuthToken()
      toast.add({
        title: "Registration success!",
        description: "Account created successfully!",
      })


      // 6. Redirect after successful registration
      router.push("/");
      router.refresh();

    } catch (error) {
      toast.add({
        title: "Registration failed!",
        description: "Registration failed! please try again",
      })
    }
  }

  return (
    <Card className="rounded-3xl border-border/60 bg-card/80 py-0 shadow-2xl ring-1 shadow-red-950/5 ring-border/60 backdrop-blur-xl">
      <CardHeader className="gap-2 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-6 py-6 sm:px-8">
        <Badge
          variant="secondary"
          className="w-fit rounded-full border border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-300"
        >
          <Droplet className="fill-current" />
          Donor registration
        </Badge>
        <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
          Create your account
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Share a few details and become part of a community that saves lives
          every day.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 py-6 sm:px-8 sm:py-8">
        <form
          onSubmit={handleSubmit}
          encType="multipart/form-data"
          className="space-y-6"
        >
          <FieldGroup className="gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <InputGroup className={fieldHeight}>
                  <InputGroupAddon>
                    <Mail className="text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-full text-sm"
                  />
                </InputGroup>
              </Field>

              <Field>
                <FieldLabel htmlFor="name">Full name</FieldLabel>
                <InputGroup className={fieldHeight}>
                  <InputGroupAddon>
                    <User className="text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                    className="h-full text-sm"
                  />
                </InputGroup>
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="avatar">Avatar</FieldLabel>
              <label
                htmlFor="avatar"
                className="group relative flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-red-500/30 bg-gradient-to-br from-red-500/5 via-background to-background p-4 transition-all focus-within:border-red-500/60 focus-within:ring-3 focus-within:ring-red-500/10 hover:border-red-500/60 hover:bg-red-500/5"
              >
                <Avatar
                  size="lg"
                  className="size-14! ring-2 ring-red-500/20 ring-offset-2 ring-offset-background"
                >
                  {avatarPreview ? (
                    <AvatarImage src={avatarPreview} alt="Avatar preview" />
                  ) : null}
                  <AvatarFallback className="bg-red-500/10 text-red-500">
                    <Upload className="size-5" />
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {avatarName || "Upload your profile photo"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    PNG, JPG or WEBP · uploaded to ImgBB
                  </p>
                </div>

                <span className="hidden rounded-full border border-border/60 bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition-colors group-hover:border-red-500/30 sm:inline-flex">
                  {avatarName ? "Change" : "Choose file"}
                </span>

                <input
                  id="avatar"
                  name="avatar"
                  type="file"
                  accept="image/*"
                  required
                  onChange={handleAvatarChange}
                  className="sr-only"
                />
              </label>
            </Field>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="bloodGroup">Blood group</FieldLabel>
                <Select
                  name="bloodGroup"
                  required
                  value={bloodGroup}
                  onValueChange={setBloodGroup}
                >
                  <SelectTrigger
                    id="bloodGroup"
                    className="h-11! w-full! rounded-xl px-3"
                  >
                    <Droplet className="size-4 text-red-500" />
                    <SelectValue placeholder="Select group" />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((group) => (
                      <SelectItem key={group} value={group}>
                        {group}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="district">District</FieldLabel>
                <Select
                  name="district"
                  required
                  value={district}
                  onValueChange={handleDistrictChange}
                >
                  <SelectTrigger
                    id="district"
                    className="h-11! w-full! rounded-xl px-3"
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

              <Field className="sm:col-span-2 lg:col-span-1">
                <FieldLabel htmlFor="upazila">Upazila</FieldLabel>
                <Select
                  name="upazila"
                  required
                  disabled={!district}
                  value={upazila}
                  onValueChange={setUpazila}
                >
                  <SelectTrigger
                    id="upazila"
                    className="h-11! w-full! rounded-xl px-3"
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

            <div className="grid gap-5 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <InputGroup className={fieldHeight}>
                  <InputGroupAddon>
                    <Lock className="text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="h-full text-sm"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="rounded-full"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>Use at least 8 characters.</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="confirm_password">
                  Confirm password
                </FieldLabel>
                <InputGroup className={fieldHeight}>
                  <InputGroupAddon>
                    <Lock className="text-muted-foreground" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="confirm_password"
                    name="confirm_password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Repeat your password"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="h-full text-sm"
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      size="icon-sm"
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="rounded-full"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </div>

            <input type="hidden" name="status" value="active" />

            <Button
              type="submit"
              size="lg"
              className={cn(
                "h-12 w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 hover:shadow-red-500/30"
              )}
            >
              <UserPlus className="size-4" />
              Create account
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Your account starts as an{" "}
              <span className="font-semibold text-foreground">
                active donor
              </span>
              . By registering you agree to help keep donors safe and
              respectful.
            </p>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
