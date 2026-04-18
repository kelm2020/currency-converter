import { CurrencyResponseSchema, TransformedRateResponseSchema, CurrencyResponse, TransformedRateResponse } from '../types';

export const currencyService = {
  async getCurrencies(): Promise<CurrencyResponse> {
    const response = await fetch('/api/currencies');
    if (!response.ok) throw new Error('BFF failure');
    const data = await response.json();
    return CurrencyResponseSchema.parse(data);
  },

  async getRates(base: string): Promise<TransformedRateResponse> {
    const response = await fetch(`/api/rates?base=${base}`);
    if (!response.ok) throw new Error('BFF failure');
    const data = await response.json();
    return TransformedRateResponseSchema.parse(data);
  }
};
