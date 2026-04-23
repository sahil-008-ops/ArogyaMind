/**
 * Module 1: Multimodal Input Processing Engine
 * ─────────────────────────────────────────────
 * Shared types for text, voice, and image input handlers.
 */

// ── Enums ────────────────────────────────────────────────────────────────────

export enum InputModality {
  TEXT = "text",
  VOICE = "voice",
  IMAGE = "image",
}

export enum InputStatus {
  RAW = "raw",
  SANITIZED = "sanitized",
  VALIDATED = "validated",
  ERROR = "error",
}

// ── Base Input ───────────────────────────────────────────────────────────────

export interface ProcessedInput<T = unknown> {
  id: string;
  modality: InputModality;
  status: InputStatus;
  /** ISO-8601 timestamp */
  timestamp: string;
  /** The cleaned / normalised payload */
  payload: T;
  /** Any PII that was stripped (kept only for audit, never sent to LLM) */
  strippedPII?: string[];
  /** Processing duration in ms */
  processingTimeMs: number;
  /** Errors encountered during processing */
  errors: InputError[];
}

export interface InputError {
  code: string;
  message: string;
  recoverable: boolean;
}

// ── Text ─────────────────────────────────────────────────────────────────────

export interface TextPayload {
  rawText: string;
  sanitizedText: string;
  language: string;
  charCount: number;
  wordCount: number;
}

// ── Voice ────────────────────────────────────────────────────────────────────

export interface VoicePayload {
  /** Base64 or blob URL of processed audio */
  audioData: string;
  /** Transcribed text (via STT) */
  transcript: string;
  /** 0-1 confidence of the transcription */
  confidence: number;
  /** Detected language */
  language: string;
  /** Duration of audio in seconds */
  durationSec: number;
  /** Audio format after normalisation */
  format: "wav" | "mp3" | "ogg" | "webm";
}

// ── Image ────────────────────────────────────────────────────────────────────

export interface ImagePayload {
  /** Sanitised image URL / data URI */
  imageData: string;
  /** MIME type */
  mimeType: string;
  /** Dimensions */
  width: number;
  height: number;
  /** Whether content safety check passed */
  safetyPassed: boolean;
  /** Consent verified for facial detection */
  consentVerified: boolean;
}
