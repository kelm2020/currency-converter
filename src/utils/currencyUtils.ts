/**
 * Pure function to convert an amount given an exchange rate.
 * @param amount The base amount to convert.
 * @param rate The exchange rate from base to target currency.
 * @returns The converted amount.
 */
export const convertCurrency = (amount: number, rate: number): number => {
  if (amount < 0) return 0;
  return amount * rate;
};

/**
 * Format a number as currency using Intl.NumberFormat.
 * @param amount The value to format.
 * @param currencyCode The ISO currency code.
 * @returns Formatted currency string.
 */
export const formatCurrency = (amount: number, currencyCode: string): string => {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(amount);
  } catch (e) {
    return amount.toFixed(6);
  }
};
