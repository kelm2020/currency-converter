import { z } from 'zod';

const VatComplyCurrenciesSchema = z.record(z.object({
  name: z.string(),
  symbol: z.string(),
}));

export type CurrenciesData = z.infer<typeof VatComplyCurrenciesSchema>;

const VatComplyRatesSchema = z.object({
  date: z.string(),
  base: z.string(),
  rates: z.record(z.number()),
});

export async function getCurrencies(): Promise<CurrenciesData> {
  try {
    const res = await fetch('https://api.vatcomply.com/currencies', {
      next: { revalidate: 3600 } // Cache list for 1 hour
    });
    if (!res.ok) throw new Error('Failed to fetch currencies');
    const data = await res.json();
    return VatComplyCurrenciesSchema.parse(data) as CurrenciesData;
  } catch (error) {
    console.error('getCurrencies error:', error);
    return {
      USD: { name: 'US Dollar', symbol: '$' },
      EUR: { name: 'Euro', symbol: '€' }
    };
  }
}

export async function getRates(base: string) {
  try {
    // Fetch rates and currencies in parallel for orchestration on the server
    const [ratesRes, currenciesData] = await Promise.all([
      fetch(`https://api.vatcomply.com/rates?base=${base}`, { next: { revalidate: 300 } }),
      getCurrencies()
    ]);

    if (!ratesRes.ok) throw new Error('Failed to fetch rates');
    const ratesData = await ratesRes.json();
    const validatedRates = VatComplyRatesSchema.parse(ratesData);

    // Enrich rates with metadata
    const enrichedRates = Object.entries(validatedRates.rates).map(([code, rate]) => ({
      code,
      rate,
      name: currenciesData[code]?.name || code,
      symbol: currenciesData[code]?.symbol || ''
    }));

    return {
      date: validatedRates.date,
      base: validatedRates.base,
      rates: enrichedRates,
      ratesRecord: validatedRates.rates
    };
  } catch (error) {
    console.error('getRates error:', error);
    throw error;
  }
}
