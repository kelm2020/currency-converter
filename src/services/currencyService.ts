import { 
  ExternalRatesSchema, 
  ExternalCurrenciesSchema, 
  ExchangeResponseSchema,
  type ExchangeResponse
} from '@/lib/validations/currencySchema';
import { ExternalApiError } from '@/lib/exceptions';

/**
 * Server-side service for Currency Data Orchestration
 */
export const currencyService = {
  /**
   * Fetches and orchestrates exchange rates from VatComply
   * @param base Base currency code (e.g., 'USD')
   */
  async getExchangeRates(base: string = 'USD'): Promise<ExchangeResponse> {
    // Parallel fetch from Upstream APIs
    const [ratesRes, currenciesRes] = await Promise.all([
      fetch(`https://api.vatcomply.com/rates?base=${base}`, {
        next: { revalidate: 300 }, // Cache rates for 5 minutes
      }),
      fetch('https://api.vatcomply.com/currencies', {
        next: { revalidate: 3600 }, // Cache currency metadata for 1 hour
      })
    ]);

    if (!ratesRes.ok || !currenciesRes.ok) {
      throw new ExternalApiError('Upstream Provider (VatComply) Unavailable', {
        ratesStatus: ratesRes.status,
        currenciesStatus: currenciesRes.status
      });
    }

    const [rawRates, rawCurrencies] = await Promise.all([
      ratesRes.json(),
      currenciesRes.json()
    ]);

    // Validation Layer (Strictly schema based)
    const validatedRates = ExternalRatesSchema.parse(rawRates);
    const validatedCurrencies = ExternalCurrenciesSchema.parse(rawCurrencies);

    // Business Logic / Transformation Layer
    const enrichedRates = Object.entries(validatedRates.rates).map(([code, rate]) => ({
      code,
      rate,
      name: validatedCurrencies[code]?.name || code,
      symbol: validatedCurrencies[code]?.symbol || '',
    }));

    const response = {
      base: validatedRates.base,
      date: validatedRates.date,
      rates: enrichedRates,
    };

    // Final Contract Check
    return ExchangeResponseSchema.parse(response);
  }
};
