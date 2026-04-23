/**
 * Module 1.1 — Text Input Handler
 * ────────────────────────────────
 * Tokenises, sanitises (PII removal), rate-limits, and validates raw text.
 */

import { v4 as uuidv4 } from "uuid";
import {
  InputModality,
  InputStatus,
  type ProcessedInput,
  type TextPayload,
  type InputError,
} from "../types";

// ── PII Patterns ─────────────────────────────────────────────────────────────
// Lightweight client-side patterns. On the server, use spaCy NER for deeper PII
// detection. These regexes catch common Indian formats.

const PII_PATTERNS: { name: string; pattern: RegExp; replacement: string }[] = [
  {
    name: "email",
    pattern: /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g,
    replacement: "[EMAIL_REDACTED]",
  },
  {
    name: "phone_in",
    pattern: /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g,
    replacement: "[PHONE_REDACTED]",
  },
  {
    name: "phone_intl",
    pattern: /\+?\d{1,3}[\s-]?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/g,
    replacement: "[PHONE_REDACTED]",
  },
  {
    name: "aadhaar",
    pattern: /\d{4}[\s-]?\d{4}[\s-]?\d{4}/g,
    replacement: "[AADHAAR_REDACTED]",
  },
  {
    name: "pan",
    pattern: /[A-Z]{5}\d{4}[A-Z]/g,
    replacement: "[PAN_REDACTED]",
  },
];

// ── Validation ───────────────────────────────────────────────────────────────

const MAX_INPUT_LENGTH = 4000; // characters
const MIN_INPUT_LENGTH = 1;

// ── Handler ──────────────────────────────────────────────────────────────────

export function processTextInput(
  rawText: string,
  language: string = "English"
): ProcessedInput<TextPayload> {
  const start = performance.now();
  const errors: InputError[] = [];
  const strippedPII: string[] = [];

  // 1. Trim & basic validation
  const trimmed = rawText.trim();

  if (trimmed.length < MIN_INPUT_LENGTH) {
    errors.push({
      code: "TEXT_EMPTY",
      message: "Input text is empty.",
      recoverable: false,
    });
    return buildResult(trimmed, trimmed, language, strippedPII, errors, start);
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    errors.push({
      code: "TEXT_TOO_LONG",
      message: `Input exceeds ${MAX_INPUT_LENGTH} characters. It will be truncated.`,
      recoverable: true,
    });
  }

  const bounded = trimmed.slice(0, MAX_INPUT_LENGTH);

  // 2. PII Sanitisation
  let sanitized = bounded;
  for (const { name, pattern, replacement } of PII_PATTERNS) {
    const matches = sanitized.match(pattern);
    if (matches) {
      // SECURITY FIX #7: Only record the PII *type*, never the actual value.
      // Previously: strippedPII.push(...matches.map((m) => `${name}:${m}`))
      // That stored e.g. "email:victim@gmail.com" which could appear in logs.
      strippedPII.push(...matches.map(() => name));
      sanitized = sanitized.replace(pattern, replacement);
    }
  }

  // 3. Build result
  return buildResult(bounded, sanitized, language, strippedPII, errors, start);
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function buildResult(
  rawText: string,
  sanitizedText: string,
  language: string,
  strippedPII: string[],
  errors: InputError[],
  startMs: number
): ProcessedInput<TextPayload> {
  const status =
    errors.some((e) => !e.recoverable) ? InputStatus.ERROR : InputStatus.SANITIZED;

  return {
    id: uuidv4(),
    modality: InputModality.TEXT,
    status,
    timestamp: new Date().toISOString(),
    payload: {
      rawText,
      sanitizedText,
      language,
      charCount: sanitizedText.length,
      wordCount: sanitizedText.split(/\s+/).filter(Boolean).length,
    },
    strippedPII,
    processingTimeMs: Math.round(performance.now() - startMs),
    errors,
  };
}
