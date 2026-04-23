/**
 * Core Compliance Layer
 * ─────────────────────
 * Privacy sanitization, audit logging stubs, and DPDP/GDPR helpers.
 * All PII must pass through here before reaching any LLM or storage.
 */

import type { AuditLogEntry } from "../shared/types";
import { v4 as uuidv4 } from "uuid";

// ── In-memory audit buffer (production: append-only DB) ──────────────────────

const auditBuffer: AuditLogEntry[] = [];
const MAX_BUFFER_SIZE = 500;

/**
 * Log an action for compliance auditing.
 * Production: writes to immutable append-only log (7-year retention).
 */
export function auditLog(
  action: string,
  userId: string,
  moduleName: string,
  details: Record<string, unknown> = {}
): void {
  const entry: AuditLogEntry = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    action,
    userId,
    moduleName,
    details,
    sanitizedDescription: `[${moduleName}] ${action}`,
  };

  auditBuffer.push(entry);

  // Prevent unbounded growth in dev
  if (auditBuffer.length > MAX_BUFFER_SIZE) {
    auditBuffer.splice(0, auditBuffer.length - MAX_BUFFER_SIZE);
  }

  // In development, also log to console
  if (process.env.NODE_ENV === "development") {
    console.debug(`[AUDIT] ${entry.sanitizedDescription}`, details);
  }
}

/**
 * Retrieve recent audit entries (for admin dashboard / Module 7).
 */
export function getRecentAuditLogs(count: number = 50): AuditLogEntry[] {
  return auditBuffer.slice(-count);
}

/**
 * Verify that a text string has been PII-sanitized.
 * Returns true if no common PII patterns are detected.
 */
export function verifyPIISanitization(text: string): {
  clean: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/.test(text)) {
    issues.push("Potential email address detected");
  }
  if (/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/.test(text)) {
    issues.push("Potential Indian phone number detected");
  }
  if (/\d{4}[\s-]?\d{4}[\s-]?\d{4}/.test(text)) {
    issues.push("Potential Aadhaar number detected");
  }
  if (/[A-Z]{5}\d{4}[A-Z]/.test(text)) {
    issues.push("Potential PAN number detected");
  }

  return { clean: issues.length === 0, issues };
}
