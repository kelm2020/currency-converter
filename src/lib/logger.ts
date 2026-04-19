/**
 * Enterprise Logger Module
 * Optimized for AI context, observability, and DX.
 */

import { AppError } from './exceptions';

type Level = 'info' | 'warn' | 'error' | 'debug';

interface LogPayload {
  message: string;
  level: Level;
  context?: Record<string, any>;
  error?: Error | AppError;
  timestamp: string;
}

class Logger {
  private static instance: Logger;

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private format(log: LogPayload): string {
    const errorPart = log.error ? `\nError: ${log.error.name} - ${log.error.message}\nStack: ${log.error.stack}` : '';
    const contextPart = log.context ? `\nContext: ${JSON.stringify(log.context, null, 2)}` : '';
    return `[${log.timestamp}] [${log.level.toUpperCase()}] ${log.message}${contextPart}${errorPart}`;
  }

  public debug(message: string, context?: Record<string, any>) {
    if (process.env.NODE_ENV !== 'production') {
      this.log('debug', message, context);
    }
  }

  public info(message: string, context?: Record<string, any>) {
    this.log('info', message, context);
  }

  public warn(message: string, context?: Record<string, any>, error?: Error | AppError) {
    this.log('warn', message, context, error);
  }

  public error(message: string, context?: Record<string, any>, error?: Error | AppError) {
    this.log('error', message, context, error);
  }

  private log(level: Level, message: string, context?: Record<string, any>, error?: Error | AppError) {
    const logData: LogPayload = {
      message,
      level,
      context,
      error,
      timestamp: new Date().toISOString(),
    };

    // Console transport (for now, cloud observability could be added here)
    if (level === 'error') {
      console.error(this.format(logData));
    } else if (level === 'warn') {
      console.warn(this.format(logData));
    } else {
      console.log(this.format(logData));
    }
    
    // In production, you would send this to Sentry, Datadog or specialized telemetry service.
    if (process.env.NODE_ENV === 'production' && level === 'error') {
      // Integration hook point: telemetry.captureError(error, context);
    }
  }
}

export const logger = Logger.getInstance();
