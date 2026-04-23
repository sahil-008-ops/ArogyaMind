/**
 * Module 1.2 — Voice Input Handler
 * ─────────────────────────────────
 * Normalises audio, runs browser-native STT, and scores confidence.
 *
 * Heavy audio processing (librosa, Whisper) happens server-side.
 * This client-side handler focuses on:
 *  - Browser SpeechRecognition abstraction
 *  - Confidence scoring
 *  - Silence detection stub
 *  - Graceful degradation if mic unavailable
 */

import { v4 as uuidv4 } from "uuid";
import {
  InputModality,
  InputStatus,
  type ProcessedInput,
  type VoicePayload,
  type InputError,
} from "../types";

// ── Types ────────────────────────────────────────────────────────────────────

export interface VoiceRecognitionResult {
  transcript: string;
  confidence: number;
  language: string;
  isFinal: boolean;
}

export interface VoiceHandlerOptions {
  /** BCP-47 language code, e.g. 'en-IN', 'hi-IN' */
  lang?: string;
  /** Whether to accept interim results */
  interimResults?: boolean;
  /** Auto-stop after N seconds of silence */
  silenceTimeoutMs?: number;
  /** Maximum recording duration in ms */
  maxDurationMs?: number;
}

const LANGUAGE_MAP: Record<string, string> = {
  English: "en-IN",
  Hinglish: "en-IN",
  "हिंदी (Hindi)": "hi-IN",
  "தமிழ் (Tamil)": "ta-IN",
  "తెలుగు (Telugu)": "te-IN",
};

// ── Handler ──────────────────────────────────────────────────────────────────

/**
 * Process a completed voice recognition result into a standardised
 * ProcessedInput<VoicePayload>.
 */
export function processVoiceResult(
  result: VoiceRecognitionResult,
  audioDurationSec: number = 0
): ProcessedInput<VoicePayload> {
  const start = performance.now();
  const errors: InputError[] = [];

  if (!result.transcript.trim()) {
    errors.push({
      code: "VOICE_EMPTY_TRANSCRIPT",
      message: "No speech detected in the audio.",
      recoverable: true,
    });
  }

  if (result.confidence < 0.4) {
    errors.push({
      code: "VOICE_LOW_CONFIDENCE",
      message: `Transcription confidence (${(result.confidence * 100).toFixed(0)}%) is below threshold. Please try again.`,
      recoverable: true,
    });
  }

  const status =
    errors.some((e) => !e.recoverable)
      ? InputStatus.ERROR
      : InputStatus.VALIDATED;

  return {
    id: uuidv4(),
    modality: InputModality.VOICE,
    status,
    timestamp: new Date().toISOString(),
    payload: {
      audioData: "", // populated server-side if raw audio is uploaded
      transcript: result.transcript.trim(),
      confidence: result.confidence,
      language: result.language,
      durationSec: audioDurationSec,
      format: "webm",
    },
    processingTimeMs: Math.round(performance.now() - start),
    errors,
  };
}

/**
 * Resolve the BCP-47 locale from a user-friendly language preference.
 */
export function resolveLocale(languagePreference: string): string {
  return LANGUAGE_MAP[languagePreference] ?? "en-IN";
}

/**
 * Check if browser supports Web Speech API.
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
}
