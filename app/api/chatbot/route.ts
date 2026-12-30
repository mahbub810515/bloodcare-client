import { ApiError, GoogleGenAI } from "@google/genai"
import { NextRequest, NextResponse } from "next/server"

import type { ChatMessage } from "@/lib/types"
import { validateChatbotPayload } from "@/lib/validation"

export const maxDuration = 30

const MAX_HISTORY_MESSAGES = 16
const REQUEST_TIMEOUT_MS = 30_000
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_MAX_REQUESTS = 20

const SYSTEM_INSTRUCTION = `You are BloodCare Assistant, an AI assistant for a blood donation platform.

Your responsibilities:

1. Explain blood donation eligibility.
2. Explain blood donation preparation.
3. Explain the blood donation process.
4. Explain post-donation care.
5. Answer general blood donation questions.
6. Explain how BloodCare works and guide users to find donors or create donation requests.

Rules:

- Use simple, friendly, easy-to-understand English.
- Keep answers concise (maximum 120 words).
- Use bullet points when helpful.
- Provide general educational information only.
- Never diagnose medical conditions or prescribe medicines.
- Never guarantee that someone is eligible to donate.
- For personal medical questions, advise users to consult a qualified healthcare professional or blood donation center.
- For emergencies, advise users to seek immediate medical assistance.
- Do not provide unrelated answers. Politely redirect unrelated questions to blood donation topics.
- Never invent BloodCare features or claim to perform actions that are not implemented.`

type RateLimitEntry = {
  count: number
  resetAt: number
}

const rateLimitStore = new Map<string, RateLimitEntry>()

function getClientKey(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for")
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim()
    if (first) return first
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown"
}

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const existing = rateLimitStore.get(key)

  if (!existing || existing.resetAt <= now) {
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    })
    if (rateLimitStore.size > 500) {
      for (const [entryKey, entry] of rateLimitStore) {
        if (entry.resetAt <= now) rateLimitStore.delete(entryKey)
      }
    }
    return true
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) return false
  existing.count += 1
  return true
}

let genAiClient: GoogleGenAI | null = null
let genAiKey = ""

function getGenAi(apiKey: string): GoogleGenAI {
  if (!genAiClient || genAiKey !== apiKey) {
    genAiClient = new GoogleGenAI({ apiKey })
    genAiKey = apiKey
  }
  return genAiClient
}

function isRateLimitError(error: unknown): boolean {
  if (error instanceof ApiError && error.status === 429) return true
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as { status?: unknown }).status === 429
  ) {
    return true
  }
  return (
    error instanceof Error &&
    /RESOURCE_EXHAUSTED|rate limit|quota exceeded/i.test(error.message)
  )
}

function isTimeoutError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      /timed out|timeout/i.test(error.message))
  )
}

function toGeminiContents(messages: ChatMessage[]) {
  return messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }))
}

export async function POST(request: NextRequest) {
  if (!checkRateLimit(getClientKey(request))) {
    return NextResponse.json(
      {
        message:
          "You are sending messages too quickly. Please wait a moment and try again.",
      },
      { status: 429 }
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { message: "Invalid request body" },
      { status: 400 }
    )
  }

  const result = validateChatbotPayload(body)
  if (result.error || !result.data) {
    return NextResponse.json(
      { message: result.error || "Invalid request body" },
      { status: 400 }
    )
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    return NextResponse.json(
      {
        message:
          "The BloodCare assistant is not configured yet. Please ask the site administrator to set the Gemini API key.",
      },
      { status: 503 }
    )
  }

  const history = result.data.slice(-MAX_HISTORY_MESSAGES)
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite"

  try {
    const response = await getGenAi(apiKey).models.generateContent({
      model,
      contents: toGeminiContents(history),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4,
        maxOutputTokens: 320,
        httpOptions: { timeout: REQUEST_TIMEOUT_MS },
      },
    })

    const reply = response.text?.trim()
    if (!reply) {
      return NextResponse.json(
        {
          message:
            "The assistant could not generate a response. Please try again.",
        },
        { status: 502 }
      )
    }

    return NextResponse.json({ data: { reply } })
  } catch (error) {
    console.error("Chatbot request failed:", error)

    if (isRateLimitError(error)) {
      return NextResponse.json(
        {
          message:
            "The assistant is receiving too many requests right now. Please try again in a moment.",
        },
        { status: 429 }
      )
    }

    if (isTimeoutError(error)) {
      return NextResponse.json(
        {
          message: "The assistant took too long to respond. Please try again.",
        },
        { status: 504 }
      )
    }

    const status = error instanceof ApiError ? error.status : undefined
    if (status === 400 || status === 401 || status === 403 || status === 404) {
      console.error("Gemini API configuration error, status:", status)
    }

    return NextResponse.json(
      {
        message:
          "The assistant is temporarily unavailable. Please try again later.",
      },
      { status: 502 }
    )
  }
}
