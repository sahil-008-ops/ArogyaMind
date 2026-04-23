/**
 * Module 4 — Counseling Engine (Stub)
 * ────────────────────────────────────
 * CBT algorithm module and crisis intervention stubs.
 * This will be expanded in Phase 2.
 */

import type { TextFeatures } from "../02-feature-extraction/types";

// ── Crisis Detection Service ─────────────────────────────────────────────────

export interface CrisisAssessment {
  isCrisis: boolean;
  severity: "none" | "low" | "moderate" | "high" | "imminent";
  triggers: string[];
  recommendedAction: "continue_session" | "escalate_human" | "emergency_resources";
  resources: CrisisResource[];
}

export interface CrisisResource {
  name: string;
  phone: string;
  url?: string;
  available: string; // e.g. "24/7"
}

const INDIA_CRISIS_RESOURCES: CrisisResource[] = [
  { name: "iCall", phone: "9152987821", available: "Mon-Sat, 8am-10pm" },
  { name: "Vandrevala Foundation", phone: "1860-2662-345", url: "https://www.vandrevalafoundation.com", available: "24/7" },
  { name: "SNEHI", phone: "044-24640050", available: "24/7" },
];

/**
 * Assess crisis level based on extracted text features.
 * SLA target: < 30 seconds to human review if crisis detected.
 */
export function assessCrisis(features: TextFeatures): CrisisAssessment {
  if (!features.crisisFlag) {
    return {
      isCrisis: false,
      severity: "none",
      triggers: [],
      recommendedAction: "continue_session",
      resources: [],
    };
  }

  // Determine severity based on emotion intensity
  const fearLevel = features.emotions.fear;
  const sadnessLevel = features.emotions.sadness;
  const avgDistress = (fearLevel + sadnessLevel) / 2;

  let severity: CrisisAssessment["severity"];
  let recommendedAction: CrisisAssessment["recommendedAction"];

  if (avgDistress > 0.7) {
    severity = "imminent";
    recommendedAction = "emergency_resources";
  } else if (avgDistress > 0.4) {
    severity = "high";
    recommendedAction = "escalate_human";
  } else {
    severity = "moderate";
    recommendedAction = "escalate_human";
  }

  return {
    isCrisis: true,
    severity,
    triggers: features.topics,
    recommendedAction,
    resources: INDIA_CRISIS_RESOURCES,
  };
}

// ── CBT Module Stubs ─────────────────────────────────────────────────────────

export interface CognitiveDistortion {
  name: string;
  description: string;
  detectedInText: boolean;
}

const COGNITIVE_DISTORTIONS: Omit<CognitiveDistortion, "detectedInText">[] = [
  { name: "All-or-Nothing Thinking", description: "Seeing things in black-and-white categories." },
  { name: "Catastrophizing", description: "Expecting the worst-case scenario." },
  { name: "Mind Reading", description: "Assuming you know what others are thinking." },
  { name: "Should Statements", description: "Rigid expectations about how things should be." },
  { name: "Overgeneralization", description: "Drawing broad conclusions from a single event." },
  { name: "Personalization", description: "Blaming yourself for things outside your control." },
];

/**
 * Placeholder: identify cognitive distortions in user text.
 * Production version will use fine-tuned transformer model.
 */
export function identifyCognitiveDistortions(text: string): CognitiveDistortion[] {
  const lower = text.toLowerCase();

  return COGNITIVE_DISTORTIONS.map((d) => ({
    ...d,
    detectedInText: false, // stub — server-side ML will populate this
  }));
}
