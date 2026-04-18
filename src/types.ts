import { z } from 'zod';

// Transformed Rate from BFF
export const TransformedRateSchema = z.object({
  code: z.string(),
  rate: z.number(),
  name: z.string(),
  symbol: z.string()
});

export type TransformedRate = z.infer<typeof TransformedRateSchema>;

export const TransformedRateResponseSchema = z.object({
  base: z.string(),
  date: z.string(),
  rates: z.array(TransformedRateSchema)
});

export type TransformedRateResponse = z.infer<typeof TransformedRateResponseSchema>;

// Schema para /currencies
export const CurrencyResponseSchema = z.record(
  z.string(), 
  z.object({
    name: z.string(),
    symbol: z.string()
  })
);

export type CurrencyResponse = z.infer<typeof CurrencyResponseSchema>;

export interface Currency {
  name: string;
  symbol: string;
}
