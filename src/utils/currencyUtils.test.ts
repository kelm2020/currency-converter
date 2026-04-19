import { describe, it, expect, vi } from 'vitest';
import { convertCurrency, formatCurrency } from './currencyUtils';

describe('Currency Logic Utilities', () => {
  describe('convertCurrency', () => {
    it('calculates conversion correctly with positive rate', () => {
      expect(convertCurrency(100, 0.85)).toBe(85);
    });

    it('returns 0 for negative input amounts', () => {
      expect(convertCurrency(-100, 0.85)).toBe(0);
    });

    it('handles zero amount correctly', () => {
      expect(convertCurrency(0, 500)).toBe(0);
    });

    it('handles zero rate correctly', () => {
      expect(convertCurrency(100, 0)).toBe(0);
    });

    it('handles edge case: very large numbers', () => {
      expect(convertCurrency(1000000, 1.5)).toBe(1500000);
    });
  });

  describe('formatCurrency', () => {
    it('formats a decimal number with standard 2 decimal places minimum', () => {
       const result = formatCurrency(1234.5, 'USD');
       expect(result).toContain('1,234.50');
    });

    it('handles up to 6 decimal places for high precision', () => {
      const result = formatCurrency(1.1234567, 'USD');
      expect(result).toBe('1.123457'); // Rounds at 6th place
    });

    it('falls back to toFixed if Intl.NumberFormat throws', () => {
      const original = Intl.NumberFormat;
      // @ts-ignore - Mocking specifically to trigger the catch block
      Intl.NumberFormat = vi.fn().mockImplementation(() => {
        throw new Error('Formatting failed');
      });

      const result = formatCurrency(1.123456, 'USD');
      expect(result).toBe('1.123456');

      // @ts-ignore
      Intl.NumberFormat = original;
    });
  });
});
