/**
 * Core Shared — Unified Error Handling
 * ─────────────────────────────────────
 * Consistent error classes for all modules. Graceful degradation if
 * any modality fails.
 */

export enum ErrorSeverity {
  LOW = "low",         // Informational, non-blocking
  MEDIUM = "medium",   // Degraded experience, but recoverable
  HIGH = "high",       // Significant issue, needs attention
  CRITICAL = "critical", // System failure, escalate immediately
}

export class ModuleError extends Error {
  public readonly code: string;
  public readonly severity: ErrorSeverity;
  public readonly moduleName: string;
  public readonly recoverable: boolean;
  public readonly timestamp: string;

  constructor(opts: {
    code: string;
    message: string;
    severity: ErrorSeverity;
    moduleName: string;
    recoverable: boolean;
    cause?: Error;
  }) {
    super(opts.message);
    this.name = "ModuleError";
    this.code = opts.code;
    this.severity = opts.severity;
    this.moduleName = opts.moduleName;
    this.recoverable = opts.recoverable;
    this.timestamp = new Date().toISOString();
    if (opts.cause) this.cause = opts.cause;
  }
}

/**
 * Crisis Detection Error — always CRITICAL severity.
 * Triggers immediate escalation to human review.
 */
export class CrisisDetectionError extends ModuleError {
  constructor(userId: string, details: string) {
    super({
      code: "CRISIS_DETECTED",
      message: `Crisis indicators detected for user. ${details}`,
      severity: ErrorSeverity.CRITICAL,
      moduleName: "crisis-intervention",
      recoverable: false,
    });
  }
}

/**
 * Wrap an operation with graceful degradation.
 * If the operation fails, returns the fallback value and logs the error.
 */
export async function withGracefulDegradation<T>(
  operation: () => Promise<T>,
  fallback: T,
  moduleName: string,
  onError?: (error: ModuleError) => void
): Promise<T> {
  try {
    return await operation();
  } catch (err) {
    const moduleError = new ModuleError({
      code: "GRACEFUL_DEGRADATION",
      message: err instanceof Error ? err.message : String(err),
      severity: ErrorSeverity.MEDIUM,
      moduleName,
      recoverable: true,
      cause: err instanceof Error ? err : undefined,
    });
    onError?.(moduleError);
    console.warn(`[${moduleName}] Graceful degradation:`, moduleError.message);
    return fallback;
  }
}
