import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { logger } from './logger';

describe('Logger', () => {
  let consoleLogSpy: any;
  let consoleWarnSpy: any;
  let consoleErrorSpy: any;

  beforeEach(() => {
    // Re-create spies before each test to ensure they are clean and correctly attached
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should log info messages to console.log', () => {
    logger.info('Test info message', { key: 'value' });
    expect(consoleLogSpy).toHaveBeenCalled();
    const lastCall = consoleLogSpy.mock.calls[0][0];
    expect(lastCall).toContain('[INFO] Test info message');
    expect(lastCall).toContain('Context:');
    expect(lastCall).toContain('"key": "value"');
  });

  it('should log warn messages to console.warn', () => {
    logger.warn('Test warn message');
    expect(consoleWarnSpy).toHaveBeenCalled();
    expect(consoleWarnSpy.mock.calls[0][0]).toContain('[WARN] Test warn message');
  });

  it('should log error messages to console.error', () => {
    const testError = new Error('Structural Failure');
    logger.error('Test error message', undefined, testError);
    expect(consoleErrorSpy).toHaveBeenCalled();
    const lastCall = consoleErrorSpy.mock.calls[0][0];
    expect(lastCall).toContain('[ERROR] Test error message');
    expect(lastCall).toContain('Error: Error - Structural Failure');
  });

  it('should log debug messages only in non-production environments', () => {
    const originalEnv = process.env.NODE_ENV;
    
    // Test in non-production
    process.env.NODE_ENV = 'development';
    logger.debug('Debug message');
    expect(consoleLogSpy).toHaveBeenCalled();
    
    consoleLogSpy.mockClear();
    
    // Test in production
    process.env.NODE_ENV = 'production';
    logger.debug('Hidden debug');
    expect(consoleLogSpy).not.toHaveBeenCalled();
    
    process.env.NODE_ENV = originalEnv;
  });
});
