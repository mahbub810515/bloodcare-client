"use client"

import { Clock, Mail, MessageSquare, Phone, Send, User } from "lucide-react"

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
  InputGroupInput,
} from "@/components/ui/input-group"
import { Textarea } from "@/components/ui/textarea"

const contactNumber = "+880 1712-345678"
const contactHref = "tel:+8801712345678"
const fieldHeight = "h-11 rounded-xl"

export function ContactSection() {
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const data = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
    }

    console.log(data)
  }

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-background py-16 sm:py-20 lg:py-24"
    >
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-10 -left-32 size-[22rem] rounded-full bg-red-500/5 blur-3xl" />
        <div className="absolute -right-28 bottom-0 size-[20rem] rounded-full bg-rose-500/5 blur-3xl" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14 lg:px-8">
        <div>
          <Badge
            variant="secondary"
            className="rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-red-600 uppercase dark:text-red-300"
          >
            <Mail className="size-3.5" />
            CONTACT US
          </Badge>

          <h2 className="mt-5 text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">
            We&apos;d love to{" "}
            <span className="bg-gradient-to-r from-rose-600 to-red-500 bg-clip-text text-transparent dark:from-rose-400 dark:to-red-300">
              hear from you.
            </span>
          </h2>

          <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
            Have a question about donating blood, requesting blood, or using
            BloodCare? Reach out and our team will be happy to help.
          </p>

          <a
            href={contactHref}
            className="group mt-8 flex items-center gap-4 rounded-3xl border border-red-500/10 bg-card/90 p-5 shadow-[0_10px_35px_-20px_rgba(15,23,42,0.25)] transition-all duration-300 hover:-translate-y-0.5 hover:border-red-500/25 hover:shadow-[0_20px_45px_-20px_rgba(225,29,72,0.25)]"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 ring-1 ring-red-500/15 transition-all duration-300 group-hover:bg-red-500 group-hover:text-white dark:text-red-300 dark:group-hover:text-white">
              <Phone className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Contact number
              </p>
              <p className="mt-0.5 text-lg font-bold tracking-tight text-foreground">
                {contactNumber}
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                For urgent blood-related questions and support.
              </p>
            </div>
          </a>

          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-border/60 bg-muted/40 p-4">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-red-500 shadow-sm ring-1 ring-border/60">
              <Clock className="size-4" />
            </span>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Prefer writing? Fill out the form and we&apos;ll get back to you
              as soon as possible.
            </p>
          </div>
        </div>

        <Card className="rounded-3xl border-border/60 bg-card/80 py-0 shadow-2xl ring-1 shadow-red-950/5 ring-border/60 backdrop-blur-xl">
          <CardHeader className="gap-2 border-b border-border/60 bg-gradient-to-br from-red-500/5 via-transparent to-transparent px-6 py-6 sm:px-8">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Send us a message
            </CardTitle>
            <CardDescription className="text-sm leading-relaxed text-muted-foreground">
              Tell us how we can help and we&apos;ll connect with you soon.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-6 sm:px-8 sm:py-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <FieldGroup className="gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="contact-name">Full name</FieldLabel>
                    <InputGroup className={fieldHeight}>
                      <InputGroupAddon>
                        <User className="text-muted-foreground" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="contact-name"
                        name="name"
                        type="text"
                        placeholder="Your full name"
                        autoComplete="name"
                        required
                        className="h-full text-sm"
                      />
                    </InputGroup>
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="contact-email">Email</FieldLabel>
                    <InputGroup className={fieldHeight}>
                      <InputGroupAddon>
                        <Mail className="text-muted-foreground" />
                      </InputGroupAddon>
                      <InputGroupInput
                        id="contact-email"
                        name="email"
                        type="email"
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className="h-full text-sm"
                      />
                    </InputGroup>
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
                  <InputGroup className={fieldHeight}>
                    <InputGroupAddon>
                      <MessageSquare className="text-muted-foreground" />
                    </InputGroupAddon>
                    <InputGroupInput
                      id="contact-subject"
                      name="subject"
                      type="text"
                      placeholder="How can we help?"
                      required
                      className="h-full text-sm"
                    />
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel htmlFor="contact-message">Message</FieldLabel>
                  <Textarea
                    id="contact-message"
                    name="message"
                    placeholder="Write your message here..."
                    required
                    className="min-h-32 rounded-xl text-sm"
                  />
                  <FieldDescription>
                    Please avoid sharing sensitive medical details in this form.
                  </FieldDescription>
                </Field>

                <Button
                  type="submit"
                  size="lg"
                  className="h-12 w-full rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-sm font-semibold text-white shadow-lg shadow-red-600/20 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 hover:shadow-red-500/30"
                >
                  <Send className="size-4" />
                  Send message
                </Button>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
