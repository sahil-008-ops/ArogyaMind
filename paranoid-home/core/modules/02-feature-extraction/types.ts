/**
 * Module 2: Feature Extraction & Sentiment Analysis
 * ──────────────────────────────────────────────────
 * Shared types for text, voice, and visual feature extractors.
 */

// ── Emotion Taxonomy ─────────────────────────────────────────────────────────

export type Emotion =
  | "joy"
  | "sadness"
  | "anger"
  | "fear"
  | "disgust"
  | "surprise"
  | "neutral";

export type Sentiment = "positive" | "negative" | "neutral" | "mixed";

export type UserIntent =
  | "seeking_advice"
  | "venting"
  | "crisis_alert"
  | "general_chat"
  | "report_request"
  | "unknown";

// ── Feature Vectors ──────────────────────────────────────────────────────────

/**
 * All numerical features are normalised to [-1, 1] range (Quality Gate).
 */
export interface TextFeatures {
  sentiment: Sentiment;
  sentimentScore: number; // -1 (very negative) to 1 (very positive)
  emotions: Record<Emotion, number>; // each -1 to 1
  primaryEmotion: Emotion;
  intent: UserIntent;
  topics: string[];
  /** Crisis keyword detected */
  crisisFlag: boolean;
}

export interface VoiceFeatures {
  /** -1 (very stressed) to 1 (very calm) */
  toneStress: number;
  /** Words per minute, normalised */
  speechRateNorm: number;
  /** -1 (very hesitant) to 1 (very confident) */
  confidenceLevel: number;
  /** Ratio of pauses to speech */
  pauseRatio: number;
  /** -1 (very low energy) to 1 (very high energy) */
  energyLevel: number;
}

export interface VisualFeatures {
  /** Detected facial expression */
  primaryExpression: string;
  /** -1 (very negative) to 1 (very positive) */
  expressionValence: number;
  /** 0 to 1 — proportion of time with eye contact */
  eyeContactRatio: number;
  /** Whether micro-expressions were detected */
  microExpressionDetected: boolean;
}

// ── Extraction Result ────────────────────────────────────────────────────────

export interface FeatureExtractionResult<T> {
  /** Which modality these features came from */
  modality: "text" | "voice" | "visual";
  /** ISO-8601 */
  extractedAt: string;
  /** The features themselves */
  features: T;
  /** Model version that produced these features */
  modelVersion: string;
  /** Processing time in ms */
  processingTimeMs: number;
  /** Overall confidence in the extraction */
  confidence: number;
}
