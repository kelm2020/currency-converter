import { describe, it, expect } from 'vitest';
import { convertCurrency } from '../utils/currencyUtils';

describe('Currency Utilities', () => {
  it('should correctly convert currency amounts', () => {
    const amount = 100;
    const rate = 0.85;
    expect(convertCurrency(amount, rate)).toBe(85);
  });

  it('should return 0 for negative amounts', () => {
    expect(convertCurrency(-10, 0.5)).toBe(0);
  });
});
