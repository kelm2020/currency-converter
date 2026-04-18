import { NextResponse } from 'next/server';
import { z } from 'zod';

const VatComplyRatesSchema = z.object({
  date: z.string(),
  base: z.string(),
  rates: z.record(z.number()),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = searchParams.get('base') || 'USD';

  try {
    // Fetch rates and currencies in parallel for orchestration
    const [ratesRes, currenciesRes] = await Promise.all([
      fetch(`https://api.vatcomply.com/rates?base=${base}`, { next: { revalidate: 300 } }),
      fetch('https://api.vatcomply.com/currencies', { next: { revalidate: 3600 } })
    ]);

    if (!ratesRes.ok || !currenciesRes.ok) {
      throw new Error('Upstream API error');
    }

    const ratesData = await ratesRes.json();
    const currenciesData = await currenciesRes.json();

    const validatedRates = VatComplyRatesSchema.parse(ratesData);
    
    // Enrich rates with currency metadata (name/symbol)
    const enrichedRates = Object.entries(validatedRates.rates).map(([code, rate]) => ({
      code,
      rate,
      name: currenciesData[code]?.name || code,
      symbol: currenciesData[code]?.symbol || ''
    }));

    return NextResponse.json({
      date: validatedRates.date,
      base: validatedRates.base,
      rates: enrichedRates,
    });
  } catch (error) {
    console.error('BFF Error [Rates Enrichment]:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rates' },
      { status: 500 }
    );
  }
}
