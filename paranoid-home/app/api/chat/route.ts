import { createAnthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { COUNSELLOR_SYSTEM_PROMPT, buildSystemPrompt } from "@/lib/counsellor";

export const runtime = "edge";
export const maxDuration = 60;

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

// Crisis keyword detection
const CRISIS_KEYWORDS = [
  "suicide", "suicidal", "kill myself", "end my life", "want to die",
  "self harm", "self-harm", "cutting myself", "overdose", "hurt myself",
  "no reason to live", "better off dead", "marna chahta", "marna chahti",
  "jeena nahi", "khatam karna", "khatam ho jaana",
];

function detectCrisis(message: string): boolean {
  const lower = message.toLowerCase();
  return CRISIS_KEYWORDS.some(kw => lower.includes(kw));
}

export async function POST(req: Request) {
  try {
    const { messages, language, intention } = await req.json();

    // Check latest user message for crisis
    const latestUser = [...messages].reverse().find((m: { role: string }) => m.role === "user");
    const isCrisis = latestUser ? detectCrisis(latestUser.content) : false;

    // Inject crisis instruction if needed
    const systemAddendum = isCrisis
      ? `\n\n## CRISIS ALERT — ACTIVE\nThe user's message contains crisis indicators. Respond with maximum compassion. Gently acknowledge their pain. Immediately provide: iCall (9152987821) and Vandrevala Foundation (1860-2662-345). Include a [CRISIS_FLAG] marker at the very start of your response.`
      : "";

    const basePrompt = buildSystemPrompt({ language, intention });

    const result = await streamText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: basePrompt + systemAddendum,
      messages,
      maxTokens: 800,
      temperature: 0.7,
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(
      JSON.stringify({ error: "Unable to connect to your wellness companion. Please try again." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
