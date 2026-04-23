/**
 * Module 2.1 — Text Feature Extractor
 * ────────────────────────────────────
 * Client-side lightweight sentiment/emotion/intent analysis.
 *
 * Production path: HuggingFace Transformers (RoBERTa, BERT) on
 * the server. This client-side version uses keyword heuristics for
 * instant UI feedback before the server response arrives.
 */

import type {
  TextFeatures,
  Sentiment,
  Emotion,
  UserIntent,
  FeatureExtractionResult,
} from "../types";

// ── Crisis Keywords ──────────────────────────────────────────────────────────

const CRISIS_KEYWORDS = [
  "suicide", "suicidal", "kill myself", "end my life", "want to die",
  "self-harm", "self harm", "cutting myself", "hurt myself",
  "no reason to live", "better off dead", "can't go on",
  "overdose", "jump off", "hang myself",
];

// ── Emotion Lexicons (lightweight heuristic) ─────────────────────────────────

const EMOTION_LEXICON: Record<Emotion, string[]> = {
  joy: ["happy", "glad", "joyful", "excited", "great", "wonderful", "amazing", "grateful", "blessed", "love", "hopeful"],
  sadness: ["sad", "unhappy", "depressed", "lonely", "hopeless", "empty", "crying", "tears", "heartbroken", "miss", "grief"],
  anger: ["angry", "furious", "mad", "frustrated", "annoyed", "irritated", "rage", "hate", "unfair", "betrayed"],
  fear: ["scared", "afraid", "anxious", "worried", "nervous", "terrified", "panic", "dread", "overwhelmed", "helpless"],
  disgust: ["disgusted", "sick", "repulsed", "awful", "terrible", "gross", "pathetic"],
  surprise: ["surprised", "shocked", "amazed", "unexpected", "unbelievable", "wow", "sudden"],
  neutral: [],
};

const POSITIVE_WORDS = ["good", "well", "better", "best", "fine", "okay", "great", "nice", "calm", "peace", "relief", "progress"];
const NEGATIVE_WORDS = ["bad", "worse", "worst", "terrible", "awful", "horrible", "struggling", "failing", "stuck", "lost", "broken", "exhausted"];

// ── Intent Detection ─────────────────────────────────────────────────────────

const INTENT_PATTERNS: { intent: UserIntent; patterns: RegExp[] }[] = [
  {
    intent: "crisis_alert",
    patterns: CRISIS_KEYWORDS.map((k) => new RegExp(k, "i")),
  },
  {
    intent: "report_request",
    patterns: [/generate.*report/i, /session.*report/i, /report.*card/i, /summary/i],
  },
  {
    intent: "seeking_advice",
    patterns: [/what should i/i, /how can i/i, /how do i/i, /any advice/i, /suggest/i, /recommend/i, /help me/i, /what can i do/i],
  },
  {
    intent: "venting",
    patterns: [/i just need to talk/i, /i feel/i, /i'm feeling/i, /stressed/i, /overwhelmed/i, /frustrated/i, /can't take/i, /so tired/i],
  },
];

// ── Main Extractor ───────────────────────────────────────────────────────────

export function extractTextFeatures(
  sanitizedText: string
): FeatureExtractionResult<TextFeatures> {
  const start = performance.now();
  const lower = sanitizedText.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);

  // Crisis detection (highest priority)
  const crisisFlag = CRISIS_KEYWORDS.some((kw) => lower.includes(kw));

  // Emotion scoring
  const emotionScores = computeEmotionScores(words);
  const primaryEmotion = determinePrimaryEmotion(emotionScores);

  // Sentiment
  const { sentiment, sentimentScore } = computeSentiment(words);

  // Intent
  const intent = detectIntent(sanitizedText, crisisFlag);

  // Topics (very basic keyword extraction)
  const topics = extractTopics(lower);

  const features: TextFeatures = {
    sentiment,
    sentimentScore,
    emotions: emotionScores,
    primaryEmotion,
    intent,
    topics,
    crisisFlag,
  };

  return {
    modality: "text",
    extractedAt: new Date().toISOString(),
    features,
    modelVersion: "heuristic-v1.0",
    processingTimeMs: Math.round(performance.now() - start),
    confidence: crisisFlag ? 0.95 : 0.6, // heuristic has moderate confidence
  };
}

// ── Internal Helpers ─────────────────────────────────────────────────────────

function computeEmotionScores(words: string[]): Record<Emotion, number> {
  const scores: Record<Emotion, number> = {
    joy: 0, sadness: 0, anger: 0, fear: 0, disgust: 0, surprise: 0, neutral: 0,
  };

  if (words.length === 0) {
    scores.neutral = 0.5;
    return scores;
  }

  for (const word of words) {
    for (const [emotion, lexicon] of Object.entries(EMOTION_LEXICON) as [Emotion, string[]][]) {
      if (lexicon.includes(word)) {
        scores[emotion] += 1;
      }
    }
  }

  // Normalise to [-1, 1]
  const maxRaw = Math.max(...Object.values(scores), 1);
  for (const key of Object.keys(scores) as Emotion[]) {
    scores[key] = Math.min(1, Math.max(-1, scores[key] / maxRaw));
  }

  // If no emotion was detected, default to neutral
  const totalSignal = Object.values(scores).reduce((a, b) => a + b, 0);
  if (totalSignal === 0) {
    scores.neutral = 0.5;
  }

  return scores;
}

function determinePrimaryEmotion(scores: Record<Emotion, number>): Emotion {
  let max: Emotion = "neutral";
  let maxVal = -Infinity;
  for (const [emotion, val] of Object.entries(scores) as [Emotion, number][]) {
    if (val > maxVal) {
      maxVal = val;
      max = emotion;
    }
  }
  return max;
}

function computeSentiment(words: string[]): { sentiment: Sentiment; sentimentScore: number } {
  let pos = 0;
  let neg = 0;
  for (const w of words) {
    if (POSITIVE_WORDS.includes(w)) pos++;
    if (NEGATIVE_WORDS.includes(w)) neg++;
  }

  const total = pos + neg || 1;
  const score = (pos - neg) / total; // -1 to 1

  let sentiment: Sentiment;
  if (pos > 0 && neg > 0) sentiment = "mixed";
  else if (score > 0.1) sentiment = "positive";
  else if (score < -0.1) sentiment = "negative";
  else sentiment = "neutral";

  return { sentiment, sentimentScore: Math.max(-1, Math.min(1, score)) };
}

function detectIntent(text: string, crisisFlag: boolean): UserIntent {
  if (crisisFlag) return "crisis_alert";
  for (const { intent, patterns } of INTENT_PATTERNS) {
    if (patterns.some((p) => p.test(text))) return intent;
  }
  return "unknown";
}

function extractTopics(lower: string): string[] {
  const topicKeywords: Record<string, string[]> = {
    work: ["work", "job", "boss", "colleague", "office", "meeting", "deadline", "career", "promotion"],
    sleep: ["sleep", "insomnia", "tired", "exhausted", "rest", "bedtime", "nightmare"],
    relationships: ["relationship", "partner", "family", "friend", "spouse", "parent", "sibling", "love"],
    anxiety: ["anxiety", "anxious", "panic", "worry", "nervous", "overthinking"],
    stress: ["stress", "stressed", "pressure", "burnout", "overworked", "overwhelmed"],
    loneliness: ["lonely", "alone", "isolated", "no one", "nobody"],
  };

  const found: string[] = [];
  for (const [topic, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some((kw) => lower.includes(kw))) {
      found.push(topic);
    }
  }
  return found;
}
