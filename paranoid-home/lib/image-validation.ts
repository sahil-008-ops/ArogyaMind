/**
 * lib/image-validation.ts
 * ─────────────────────────────────────────────────────────────────
 * SECURITY FIX #15: Validate base64 image data before sending to the API.
 *
 * Checks:
 *  - base64 string is structurally valid
 *  - MIME type is allowed (PNG, JPEG, WebP only)
 *  - Decoded size is under MAX_IMAGE_BYTES (5 MB)
 */

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;

export type AllowedImageMime = (typeof ALLOWED_MIME_TYPES)[number];

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
  mimeType?: AllowedImageMime;
  sizeBytes?: number;
}

/**
 * Validate a base64-encoded image string (with or without a data-URI prefix).
 *
 * Accepts:
 *  - Plain base64: `iVBORw0KGgo...`
 *  - Data URI:     `data:image/png;base64,iVBORw0KGgo...`
 */
export function validateBase64Image(input: string): ImageValidationResult {
  if (!input || typeof input !== "string") {
    return { valid: false, error: "Image data is missing or not a string." };
  }

  // ── Parse data-URI prefix ────────────────────────────────────────────────
  let mimeType: string | undefined;
  let base64Data: string;

  const dataUriMatch = input.match(/^data:([^;]+);base64,([\s\S]+)$/);
  if (dataUriMatch) {
    mimeType = dataUriMatch[1].toLowerCase();
    base64Data = dataUriMatch[2];
  } else {
    // No prefix — attempt plain base64 (MIME will be unknown)
    base64Data = input;
  }

  // ── Validate MIME type (if present) ─────────────────────────────────────
  if (mimeType && !ALLOWED_MIME_TYPES.includes(mimeType as AllowedImageMime)) {
    return {
      valid: false,
      error: `Image format "${mimeType}" is not allowed. Use PNG, JPEG, or WebP.`,
    };
  }

  // ── Validate base64 alphabet ─────────────────────────────────────────────
  const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
  if (!base64Regex.test(base64Data)) {
    return { valid: false, error: "Image data contains invalid base64 characters." };
  }

  // ── Validate approximate size ────────────────────────────────────────────
  // Each base64 character represents 6 bits → 3 bytes per 4 chars
  const approximateBytes = Math.ceil((base64Data.length * 3) / 4);
  if (approximateBytes > MAX_IMAGE_BYTES) {
    const sizeMb = (approximateBytes / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `Image is too large (${sizeMb} MB). Maximum allowed size is 5 MB.`,
    };
  }

  return {
    valid: true,
    mimeType: (mimeType as AllowedImageMime) ?? undefined,
    sizeBytes: approximateBytes,
  };
}
