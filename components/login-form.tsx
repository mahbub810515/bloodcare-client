"use client"

import { useState } from "react"
import { Droplet, Eye, EyeOff, Lock, LogIn, Mail } from "lucide-react"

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
import { toast } from "./ui/toast"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const router = useRouter();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const values = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    }

    try {
      // TODO: wire up Better Auth sign-in here
      const { data, error } = await authClient.signIn.email({
        email: values.email.trim().toLowerCase() as string, // required, The email address of the user.
        password: values.password as string, // required, The password of the user. It should be at least 8 characters long and max 128 by default.
        rememberMe: true, // If false, the user will be signed out when the browser is closed. (optional) (default: true)
        callbackURL: "/", // An optional URL to redirect to after the user signs in. (optional)
      })

      toast.add({
        title: `hello,${values.email}`,
        description: "sign-in successfull",
      })
      router.push("/")
      router.refresh()
    } catch (error) {
      toast.add({
        title: "Sign-in failded!",
        description: "sign-in is not successfull!! please try again",
      })

    } finally {
        toast.add({
        title: "Sign-in failded!",
        description: "something went worng!! please try again",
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
          Welcome back
        </Badge>
        <CardTitle className="text-2xl font-bold tracking-tight sm:text-3xl">
          Login to your account
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Sign in to manage donation requests, respond to urgent needs, and
          connect with donors near you.
        </CardDescription>
      </CardHeader>

      <CardContent className="px-6 py-6 sm:px-8 sm:py-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <FieldGroup className="gap-5">
            <Field>
              <FieldLabel htmlFor="email">Email</FieldLabel>
              <InputGroup className="h-11 rounded-xl">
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
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <InputGroup className="h-11 rounded-xl">
                <InputGroupAddon>
                  <Lock className="text-muted-foreground" />
                </InputGroupAddon>
                <InputGroupInput
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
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
              <FieldDescription>
                Use the email and password you registered with.
              </FieldDescription>
            </Field>

            <Button
              type="submit"
              size="lg"
              className="h-12 w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 hover:shadow-red-500/30"
            >
              <LogIn className="size-4" />
              Login
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
