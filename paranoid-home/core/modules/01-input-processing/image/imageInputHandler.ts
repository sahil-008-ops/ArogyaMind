/**
 * Module 1.3 — Image Input Handler (Stub)
 * ────────────────────────────────────────
 * Client-side validation, format check, and content-safety stub.
 *
 * Heavy processing (CLIP, OpenCV, DeepFace) happens server-side.
 * This handler performs:
 *  - File type validation
 *  - Size limits
 *  - Basic dimension extraction
 *  - Consent verification flag
 */

import { v4 as uuidv4 } from "uuid";
import {
  InputModality,
  InputStatus,
  type ProcessedInput,
  type ImagePayload,
  type InputError,
} from "../types";

// ── Configuration ────────────────────────────────────────────────────────────

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// ── Handler ──────────────────────────────────────────────────────────────────

export async function processImageInput(
  file: File,
  consentVerified: boolean = false
): Promise<ProcessedInput<ImagePayload>> {
  const start = performance.now();
  const errors: InputError[] = [];

  // 1. MIME type validation
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    errors.push({
      code: "IMAGE_INVALID_TYPE",
      message: `Only JPEG, PNG, and WebP images are accepted. Got: ${file.type}`,
      recoverable: false,
    });
  }

  // 2. Size validation
  if (file.size > MAX_FILE_SIZE_BYTES) {
    errors.push({
      code: "IMAGE_TOO_LARGE",
      message: `Image exceeds ${MAX_FILE_SIZE_BYTES / 1024 / 1024}MB limit.`,
      recoverable: false,
    });
  }

  // 3. Consent check
  if (!consentVerified) {
    errors.push({
      code: "IMAGE_NO_CONSENT",
      message: "User consent for facial/image analysis has not been verified.",
      recoverable: true,
    });
  }

  // 4. Read dimensions (only if file is valid)
  let width = 0;
  let height = 0;
  let imageData = "";

  if (!errors.some((e) => !e.recoverable)) {
    try {
      const result = await readImageDimensions(file);
      width = result.width;
      height = result.height;
      imageData = result.dataUri;
    } catch {
      errors.push({
        code: "IMAGE_READ_FAILED",
        message: "Could not read image file.",
        recoverable: false,
      });
    }
  }

  const status = errors.some((e) => !e.recoverable)
    ? InputStatus.ERROR
    : InputStatus.VALIDATED;

  return {
    id: uuidv4(),
    modality: InputModality.IMAGE,
    status,
    timestamp: new Date().toISOString(),
    payload: {
      imageData,
      mimeType: file.type,
      width,
      height,
      safetyPassed: true, // server-side CLIP check will override
      consentVerified,
    },
    processingTimeMs: Math.round(performance.now() - start),
    errors,
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function readImageDimensions(
  file: File
): Promise<{ width: number; height: number; dataUri: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () =>
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          dataUri: reader.result as string,
        });
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
