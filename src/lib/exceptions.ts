/**
 * Enterprise Exception classes for standardized error handling.
 * Following RFC 7807 (Problem Details).
 */

export type ErrorSeverity = 'error' | 'warning' | 'info';

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly severity: ErrorSeverity;
  public readonly details?: Record<string, any>;

  constructor(message: string, status = 500, code = 'INTERNAL_ERROR', severity: ErrorSeverity = 'error', details?: Record<string, any>) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.severity = severity;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  toJSON() {
    return {
      type: `https://app.currency-converter.com/errors/${this.code.toLowerCase()}`,
      title: this.name,
      status: this.status,
      detail: this.message,
      instance: typeof window !== 'undefined' ? window.location.pathname : undefined,
      code: this.code,
      severity: this.severity,
      ...this.details,
    };
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 400, 'VALIDATION_ERROR', 'warning', details);
  }
}

export class ExternalApiError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 502, 'UPSTREAM_API_ERROR', 'error', details);
  }
}

export class RateLimitError extends AppError {
  constructor(message: string) {
    super('Too many requests. Please try again later.', 429, 'RATE_LIMIT_EXCEEDED', 'warning');
  }
}
