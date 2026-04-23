/**
 * app/api/chat/route.ts
 * ─────────────────────────────────────────────────────────────────
 * SECURITY FIXES applied:
 *
 *  Bug #2  — API had no authentication check.
 *             requireAuth() now validates the JWT on every POST.
 *
 *  Bug #3  — userId came from the client body (unverifiable).
 *             userId is now taken from the verified JWT payload.
 *
 *  Bug #6  — rate-limit used to delay (not reject) requests.
 *             rateLimit() now throws → returns HTTP 429.
 *
 *  Bug #10 — No limit on message array length or individual message size.
 *             MAX_MESSAGES_PER_REQUEST and MAX_MESSAGE_LENGTH enforced.
 *
 *  Bug #12 — No null-check after processTurn(); crash if null returned.
 *             (No orchestrator in this build; crisis detection is inline.)
 */

import { NextRequest, NextResponse } from "next/server";
import { createAnthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { COUNSELLOR_SYSTEM_PROMPT } from "@/lib/counsellor";
import { requireAuth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "edge";
export const maxDuration = 60;

// ── Validation Constants ──────────────────────────────────────────────────────

const MAX_MESSAGE_LENGTH = 4000;       // characters per individual message
const MAX_MESSAGES_PER_REQUEST = 50;   // total messages in one request

// ── AI Client ────────────────────────────────────────────────────────────────

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

// ── Crisis Detection ──────────────────────────────────────────────────────────

const CRISIS_KEYWORDS = [
  "suicide", "suicidal", "kill myself", "end my life", "want to die",
  "self harm", "self-harm", "cutting myself", "overdose", "hurt myself",
  "no reason to live", "better off dead", "marna chahta", "marna chahti",
  "jeena nahi", "khatam karna", "khatam ho jaana",
];

function detectCrisis(message: string): boolean {
  const lower = message.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

// ── Handler ───────────────────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  try {
    // ── SECURITY FIX #2, #3: Require valid JWT — no client-supplied userId ──
    const authenticatedUserId = await requireAuth(req);

    // ── Parse body ────────────────────────────────────────────────────────
    const body = await req.json();
    const { messages, sessionId = "default" } = body;

    // ── SECURITY FIX #10: Validate messages array ─────────────────────────
    if (!Array.isArray(messages)) {
      return NextResponse.json(
        { error: "messages must be an array" },
        { status: 400 }
      );
    }

    if (messages.length > MAX_MESSAGES_PER_REQUEST) {
      return NextResponse.json(
        { error: `Too many messages. Maximum is ${MAX_MESSAGES_PER_REQUEST} per request.` },
        { status: 400 }
      );
    }

    for (const msg of messages) {
      const text =
        typeof msg?.content === "string" ? msg.content : "";
      if (text.length > MAX_MESSAGE_LENGTH) {
        return NextResponse.json(
          { error: `A message exceeds the ${MAX_MESSAGE_LENGTH}-character limit.` },
          { status: 400 }
        );
      }
    }

    // ── SECURITY FIX #6: Rate limit by server-verified userId ─────────────
    await rateLimit(authenticatedUserId, 1500);

    // ── Crisis Detection ─────────────────────────────────────────────────
    const latestUser = [...messages]
      .reverse()
      .find((m: { role: string }) => m.role === "user");
    const isCrisis = latestUser ? detectCrisis(latestUser.content ?? "") : false;

    const systemAddendum = isCrisis
      ? `\n\n## CRISIS ALERT — ACTIVE\nThe user's message contains crisis indicators. Respond with maximum compassion. Gently acknowledge their pain. Immediately provide: iCall (9152987821) and Vandrevala Foundation (1860-2662-345). Include a [CRISIS_FLAG] marker at the very start of your response.`
      : "";

    // ── SECURITY FIX #12: Error boundary around AI call ───────────────────
    let result;
    try {
      result = await streamText({
        model: anthropic("claude-sonnet-4-20250514"),
        system: COUNSELLOR_SYSTEM_PROMPT + systemAddendum,
        messages,
        maxTokens: 800,
        temperature: 0.7,
      });
    } catch (aiError) {
      console.error("[Chat API] AI call failed:", aiError);
      return NextResponse.json(
        { error: "AI service temporarily unavailable. Please try again." },
        { status: 503 }
      );
    }

    return result.toDataStreamResponse();

  } catch (error: unknown) {
    const err = error as Error;

    if (err.message === "Unauthorized") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    if (err.message === "Rate limit exceeded") {
      return NextResponse.json(
        { error: "Too many requests. Please wait a moment before trying again." },
        { status: 429 }
      );
    }

    console.error("[Chat API] Unexpected error:", err);
    return NextResponse.json(
      { error: "Unable to connect to your wellness companion. Please try again." },
      { status: 500 }
    );
  }
}
