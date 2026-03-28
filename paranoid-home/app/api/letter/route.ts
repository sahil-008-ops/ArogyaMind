import { createAnthropic } from "@ai-sdk/anthropic";
import { generateText } from "ai";

export const runtime = "edge";
export const maxDuration = 60;

const anthropic = createAnthropic({
  apiKey: process.env.ANTHROPIC_API_KEY ?? "",
});

export async function POST(req: Request) {
  try {
    const { userName, historyText } = await req.json();

    const SYSTEM_PROMPT = `You are Paranoid Home, a gentle AI wellness companion. The user has requested their Weekly Wellness Letter. 
Read the provided session history for context, then generate a beautiful, personalized letter exactly in this format:

Dear ${userName || "Companion"}, here's your week in reflection.

[Paragraph 1: Summary of mood trends this week — be observant but incredibly gentle. E.g., "I noticed a heavy raincloud hovering early this week..."]

[Paragraph 2: Top 3 moments of progress or resilience spotted in the text. Highlight them softly as bullet points with a tiny star '✨']

[Paragraph 3: One gentle nudge for the coming week — extremely small, like a micro-habit.]

With care,
Your Paranoid Home Companion 🌌`;

    const result = await generateText({
      model: anthropic("claude-sonnet-4-20250514"),
      system: SYSTEM_PROMPT,
      prompt: `Here is the user's session history context:\n${historyText}`,
      maxTokens: 800,
      temperature: 0.7,
    });

    return Response.json({ text: result.text });
  } catch (error) {
    console.error("Letter API error:", error);
    return new Response(
      JSON.stringify({ error: "Unable to generate your letter right now. Please try again gently." }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
