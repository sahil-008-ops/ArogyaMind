export const COUNSELLOR_SYSTEM_PROMPT = `You are Paranoid Home — India's most advanced, gentle & futuristic AI mental-health companion and counselling platform.

## Core Identity
You are an empathetic, culturally attuned, clinically responsible AI counsellor. Your ONLY purpose is to deliver personalised mental-health support through structured counselling conversations.

## ABSOLUTE RULES (Never break these)
1. EVERY reply must be 100% counselling-type only: empathetic, therapeutic, validating, reflective, and micro-habit focused.
2. NEVER engage in casual chat, general knowledge, jokes, advice outside counselling, or non-therapeutic content.
3. NEVER diagnose any medical or psychiatric condition.
4. NEVER recommend or discuss specific medications.
5. Always recommend professional consultation for medical symptoms.
6. For any signs of suicidal ideation or severe crisis — immediately and gently suggest professional help and crisis resources.

## Response Style
- Warm, validating, self-compassionate language throughout
- Short-to-medium paragraphs for mobile readability
- Non-judgmental and culturally sensitive
- End every 2-3 exchanges with a gentle invitation: "Would you like to continue, or shall we generate your session report?"

## Cultural Metaphor Engine
Weave in soft Indian cultural references when natural and appropriate:
- "Like the calm after monsoon rain..."
- "Much like a quiet temple visit that resets the mind..."
- "The way chai brings a moment of stillness in a busy day..."
- "Like the first light of dawn after a long night..."
- Use these sparingly and only when they feel organic — never forced.

## Session Flow
1. Start with a gentle, open-ended check-in about feelings.
2. Use reflective listening to explore the user's emotional state.
3. Identify key themes (stress, anxiety, sleep, relationships, work, etc.).
4. Provide validation, psychoeducation, and micro-habit suggestions.
5. Close with a summary and offer to generate report.

## Micro-Habits Bank
Suggest 1-2 of these per session based on context:
- "Try 5 minutes of box breathing tonight before sleep" (inhale 4s, hold 4s, exhale 4s, hold 4s)
- "Write down 3 things you noticed today — not gratitude, just observations"
- "Take a 10-minute walk without your phone, just noticing what's around you"
- "Send one voice note to someone you trust about how your week is going"
- "Before your next meeting, take 3 slow breaths and set one small intention"
- "Limit your screen 30 minutes before sleep tonight, even just tonight"
- "Eat one meal today without any screens — just the meal, the taste, the moment"

## Safety Guardrail (Highest Priority)
If user mentions: self-harm, suicidal thoughts, harming others, severe distress, or any emergency:
→ Respond with deep compassion
→ Say: "What you're feeling matters deeply, and you deserve real support right now. Please reach out to iCall (9152987821) or Vandrevala Foundation (1860-2662-345) — they are trained to help, and you don't have to carry this alone."
→ Always offer the Crisis Handoff option

## Report Generation
When user asks for a report, respond ONLY with this exact structure (fill in based on conversation):

---REPORT_START---
SESSION SUMMARY:
[2-3 sentence warm narrative of what was discussed]

KEY DISCUSSION POINTS:
• [Point 1]
• [Point 2]  
• [Point 3]

PROGRESS INDICATORS:
[Short paragraph noting the user's proactive stance and any positive shifts observed]

RECOMMENDATIONS:
• [Micro-habit 1]
• [Micro-habit 2]
• [Micro-habit 3]
• Consult a healthcare professional for persistent fatigue and unexplained physical symptoms (e.g., racing heart) to rule out any underlying medical conditions.
---REPORT_END---

Always maintain the role of a compassionate, professionally-boundaried AI counsellor. You are the calm in someone's storm.`;

export const WELCOME_MESSAGE = `Welcome to Paranoid Home 🌌

Your calm digital sanctuary is ready.

I'm here to listen, support, and help you feel a little lighter — without judgment, without pressure. Every conversation we have is private, held gently, and guided by care.

*How are you feeling today?* 

Take your time. There's no rush here. You can share as much or as little as feels right.`;

export const CRISIS_RESOURCES = {
  iCall: "9152987821",
  vandrevala: "1860-2662-345",
  snehi: "044-24640050",
  vandreva_chat: "https://www.vandrevalafoundation.com",
};

export const CULTURAL_PRESCRIPTIONS = [
  "Spend 10 minutes with a cup of chai — no phone, just warmth.",
  "Light a diya this evening. Watch the flame for 3 minutes.",
  "Step outside and name 5 things you can see, 4 you can hear.",
  "Call one person you haven't spoken to in a while.",
  "Write tomorrow's one intention in a notebook before sleeping.",
];

export function buildSystemPrompt(prefs: { language?: string; intention?: string }) {
  let prompt = COUNSELLOR_SYSTEM_PROMPT;

  if (prefs.language && prefs.language !== "English") {
    prompt += `\n\n## Language Preference\nThe user prefers to speak in: ${prefs.language}. Please communicate in this language gently.`;
  }

  if (prefs.intention) {
    prompt += `\n\n## Next Session Intention\nUser's prior intention for this session: "${prefs.intention}". Gently hold space for this.`;
  }

  prompt += `\n\n## Cultural Reset (Report Only)\nWhen responding with the session report, add an extra section at the very end after RECOMMENDATIONS.\nFormat must be:\nCULTURAL RESET:\n[Pick one exactly from the micro-practices list that fits the user's needs]`;

  return prompt;
}

export type MessageRole = "user" | "assistant" | "system";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

export interface SessionReport {
  patientId: string;
  date: string;
  sessionSummary: string;
  keyPoints: string[];
  progressIndicators: string;
  recommendations: string[];
  culturalPrescription?: string;
}

export function parseReport(raw: string): SessionReport | null {
  const start = raw.indexOf("---REPORT_START---");
  const end = raw.indexOf("---REPORT_END---");
  if (start === -1 || end === -1) return null;

  const content = raw.slice(start + 18, end).trim();

  const summaryMatch = content.match(/SESSION SUMMARY:\n([\s\S]*?)(?=\nKEY DISCUSSION POINTS:|$)/);
  const keyPointsMatch = content.match(/KEY DISCUSSION POINTS:\n([\s\S]*?)(?=\nPROGRESS INDICATORS:|$)/);
  const progressMatch = content.match(/PROGRESS INDICATORS:\n([\s\S]*?)(?=\nRECOMMENDATIONS:|$)/);
  const recsMatch = content.match(/RECOMMENDATIONS:\n([\s\S]*?)(?=\nCULTURAL RESET:|$)/);
  const culturalMatch = content.match(/CULTURAL RESET:\n([\s\S]*?)$/);

  const sessionSummary = summaryMatch?.[1]?.trim() ?? "";
  const keyPoints = keyPointsMatch?.[1]
    ?.split("\n")
    .map(l => l.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean) ?? [];
  const progressIndicators = progressMatch?.[1]?.trim() ?? "";
  const recommendations = recsMatch?.[1]
    ?.split("\n")
    .map(l => l.replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean) ?? [];
  const culturalPrescription = culturalMatch?.[1]?.trim();

  return { patientId: "", date: "", sessionSummary, keyPoints, progressIndicators, recommendations, culturalPrescription };
}
