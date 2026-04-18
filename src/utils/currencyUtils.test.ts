import { describe, it, expect } from 'vitest';
import { convertCurrency } from './currencyUtils';

describe('convertCurrency', () => {
  it('should correctly convert USD to EUR given a rate', () => {
    const amount = 100;
    const rate = 0.85;
    expect(convertCurrency(amount, rate)).toBe(85);
  });

  it('should return 0 for negative amounts', () => {
    expect(convertCurrency(-100, 0.85)).toBe(0);
  });

  it('should return 0 if rate is 0', () => {
    expect(convertCurrency(100, 0)).toBe(0);
  });

  it('should handle small decimal rates', () => {
    expect(convertCurrency(1, 0.000001)).toBe(0.000001);
  });
});
