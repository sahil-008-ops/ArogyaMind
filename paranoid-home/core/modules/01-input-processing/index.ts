/**
 * Module 1 — Multimodal Input Processing Engine
 * ──────────────────────────────────────────────
 * Public API barrel file. Import everything from here.
 */

// Types
export * from "./types";

// Handlers
export { processTextInput } from "./text/textInputHandler";
export {
  processVoiceResult,
  resolveLocale,
  isSpeechRecognitionSupported,
  type VoiceRecognitionResult,
  type VoiceHandlerOptions,
} from "./voice/voiceInputHandler";
export { processImageInput } from "./image/imageInputHandler";
