import { z } from 'zod';

/**
 * Contract for the external VatComply Rates API
 */
export const ExternalRatesSchema = z.object({
  date: z.string(),
  base: z.string(),
  rates: z.record(z.number()),
});

/**
 * Contract for the external VatComply Currencies API
 */
export const ExternalCurrenciesSchema = z.record(
  z.object({
    name: z.string(),
    symbol: z.string(),
  })
);

/**
 * Enriched Rate format used by our Frontend
 */
export const EnrichedRateSchema = z.object({
  code: z.string(),
  rate: z.number(),
  name: z.string(),
  symbol: z.string(),
});

export const ExchangeResponseSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: z.array(EnrichedRateSchema),
});

export type ExternalRates = z.infer<typeof ExternalRatesSchema>;
export type ExternalCurrencies = z.infer<typeof ExternalCurrenciesSchema>;
export type EnrichedRate = z.infer<typeof EnrichedRateSchema>;
export type ExchangeResponse = z.infer<typeof ExchangeResponseSchema>;
