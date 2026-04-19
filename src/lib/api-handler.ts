import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { logger } from './logger';
import { AppError, ValidationError } from './exceptions';

/**
 * Higher-order function to standardize API Route Handler error handling.
 * Implements RFC 7807 (Problem Details).
 */
export function withErrorHandler(handler: Function) {
  return async (...args: any[]) => {
    try {
      return await handler(...args);
    } catch (error) {
      const timestamp = new Date().toISOString();
      let responseError: AppError;

      if (error instanceof AppError) {
        responseError = error;
      } else if (error instanceof ZodError) {
        // Transform Zod validation error to domain ValidationError
        responseError = new ValidationError('Contract Validation Failed', {
          issues: error.issues,
        });
      } else {
        // Genuine unhandled exception
        const message = error instanceof Error ? error.message : 'Unknown Internal Server Error';
        responseError = new AppError(message, 500, 'INTERNAL_SERVER_ERROR');
      }

      logger.error(`API_EXCEPTION_CAUGHT [${responseError.code}]`, { 
        timestamp,
        path: args[0]?.url 
      }, responseError);

      return NextResponse.json(responseError.toJSON(), { status: responseError.status });
    }
  };
}
