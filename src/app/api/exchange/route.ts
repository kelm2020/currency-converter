import { NextResponse } from 'next/server';
import { 
  ExternalRatesSchema, 
  ExternalCurrenciesSchema, 
  ExchangeResponseSchema 
} from '@/lib/validations/currencySchema';

/**
 * BFF Route Handler for Exchange Rates
 * Orchestrates data from multiple external sources and transforms it for the UI.
 * Implements SWR (Stale-While-Revalidate) caching strategy.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get('base') || 'USD';

  try {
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
      return NextResponse.json(
        { error: 'Upstream Provider Unavailable' }, 
        { status: 502 }
      );
    }

    const [rawRates, rawCurrencies] = await Promise.all([
      ratesRes.json(),
      currenciesRes.json()
    ]);

    // Validation Layer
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
    return NextResponse.json(ExchangeResponseSchema.parse(response));

  } catch (error) {
    console.error('[API_EXCHANGE_ERROR]:', error);
    return NextResponse.json(
      { error: 'Internal Server Orchestration Error' }, 
      { status: 500 }
    );
  }
}
