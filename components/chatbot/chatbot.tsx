"use client"

import { useEffect, useRef, useState } from "react"
import { Bot, Droplet, Loader2, MessageCircle, Send, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import type {
  ChatMessage,
  ChatbotRequest,
  ChatbotResponse,
} from "@/lib/types"
import { cn } from "@/lib/utils"

type UiMessage = ChatMessage & { id: string }

const WELCOME_MESSAGE: UiMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi, I'm the BloodCare Assistant. I can answer general questions about blood donor eligibility, preparing for donation, the donation process, aftercare, blood groups and compatibility, and donation frequency. I'm not a doctor, so please consult a qualified healthcare professional for personal medical advice.",
}

const SUGGESTED_QUESTIONS = [
  "Who can donate blood?",
  "How should I prepare before donating?",
  "What happens during blood donation?",
  "What should I do after donating?",
  "Which blood groups are compatible?",
  "How often can I donate blood?",
]

function createMessageId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<UiMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const container = scrollRef.current
    if (!container) return
    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    })
  }, [messages, sending, error, open])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  async function sendMessage(rawContent: string) {
    const content = rawContent.trim()
    if (!content || sending) return

    const userMessage: UiMessage = {
      id: createMessageId("user"),
      role: "user",
      content,
    }
    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setInput("")
    setError(null)
    setSending(true)

    try {
      const history: ChatMessage[] = nextMessages
        .filter((message) => message.id !== WELCOME_MESSAGE.id)
        .slice(-16)
        .map(({ role, content: messageContent }) => ({
          role,
          content: messageContent,
        }))

      const payload: ChatbotRequest = { messages: history }
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      const body = (await response.json().catch(() => null)) as
        | (Partial<ChatbotResponse> & { message?: string })
        | null

      if (!response.ok) {
        throw new Error(
          body?.message ||
            "The assistant could not respond right now. Please try again."
        )
      }

      const reply = body?.data?.reply?.trim()
      if (!reply) {
        throw new Error(
          "The assistant returned an empty response. Please try again."
        )
      }

      setMessages((previous) => [
        ...previous,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: reply,
        },
      ])
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  return (
    <>
      {!open ? (
        <Button
          size="icon"
          aria-label="Open BloodCare assistant chat"
          onClick={() => setOpen(true)}
          className="fixed right-4 bottom-4 z-50 size-14 rounded-full bg-gradient-to-br from-rose-600 to-red-600 text-white shadow-2xl shadow-red-600/30 transition-all hover:-translate-y-0.5 hover:from-rose-500 hover:to-red-500 sm:right-6 sm:bottom-6"
        >
          <MessageCircle className="size-6" />
          <span className="absolute -top-0.5 -right-0.5 size-3.5 rounded-full border-2 border-background bg-emerald-400" />
        </Button>
      ) : (
        <section
          aria-label="BloodCare assistant chat"
          className="fixed inset-x-3 bottom-3 z-50 flex h-[min(78svh,600px)] flex-col overflow-hidden rounded-3xl border border-border/60 bg-background shadow-2xl shadow-red-950/20 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[600px] sm:w-[400px]"
        >
          <header className="flex items-center gap-3 bg-gradient-to-r from-rose-600 to-red-600 px-4 py-3 text-white">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Bot className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold">BloodCare Assistant</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/80">
                <span className="size-1.5 rounded-full bg-emerald-300" />
                Blood donation help
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close chat"
              onClick={() => setOpen(false)}
              className="rounded-full text-white hover:bg-white/15 hover:text-white"
            >
              <X />
            </Button>
          </header>

          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto bg-muted/20 px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex items-start gap-2",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" ? (
                  <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-300">
                    <Droplet className="size-4 fill-current" />
                  </span>
                ) : null}
                <div
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap shadow-sm",
                    message.role === "user"
                      ? "rounded-br-md bg-gradient-to-r from-rose-600 to-red-600 text-white"
                      : "rounded-bl-md border border-border/60 bg-card text-card-foreground"
                  )}
                >
                  {message.content}
                </div>
              </div>
            ))}

            {messages.length === 1 && !sending ? (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-medium text-muted-foreground">
                  Suggested questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(question)}
                      disabled={sending}
                      className="rounded-full border border-red-500/20 bg-background px-3 py-1.5 text-left text-xs font-medium text-foreground shadow-sm transition-colors hover:border-red-500/40 hover:bg-red-500/5 disabled:opacity-50"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {sending ? (
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-600 dark:text-red-300">
                  <Droplet className="size-4 fill-current" />
                </span>
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-border/60 bg-card px-3.5 py-2.5 text-sm text-muted-foreground shadow-sm">
                  <Loader2 className="size-4 animate-spin text-red-500" />
                  Thinking...
                </div>
              </div>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="mx-3 mb-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs leading-relaxed text-destructive"
            >
              {error}
            </div>
          ) : null}

          <div className="border-t border-border/60 bg-background p-3">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                maxLength={2000}
                placeholder="Ask about blood donation..."
                aria-label="Message BloodCare assistant"
                className="max-h-28 min-h-11 flex-1 resize-none rounded-xl py-2.5"
              />
              <Button
                type="submit"
                size="icon-lg"
                aria-label="Send message"
                disabled={sending || !input.trim()}
                className="size-11 shrink-0 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-lg shadow-red-600/20 hover:from-rose-500 hover:to-red-500"
              >
                {sending ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Send />
                )}
              </Button>
            </form>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-muted-foreground">
              General blood donation information only. Consult a healthcare
              professional for personal medical advice.
            </p>
          </div>
        </section>
      )}
    </>
  )
}
