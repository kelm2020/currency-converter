import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { currencyService } from './currencyService';
import { ExternalApiError } from '@/lib/exceptions';

const server = setupServer(
  http.get('https://api.vatcomply.com/rates', () => {
    return HttpResponse.json({
      date: '2025-08-08',
      base: 'USD',
      rates: { EUR: 0.85, GBP: 0.72 }
    });
  }),
  http.get('https://api.vatcomply.com/currencies', () => {
    return HttpResponse.json({
      USD: { name: 'US Dollar', symbol: '$' },
      EUR: { name: 'Euro', symbol: '€' },
      GBP: { name: 'British Pound', symbol: '£' }
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('currencyService', () => {
  it('correctly orchestrates rates and currencies', async () => {
    const result = await currencyService.getExchangeRates('USD');
    
    expect(result.base).toBe('USD');
    expect(result.rates).toHaveLength(2); // EUR and GBP
    
    const eur = result.rates.find(r => r.code === 'EUR');
    expect(eur).toBeDefined();
    expect(eur?.name).toBe('Euro');
    expect(eur?.rate).toBe(0.85);
  });

  it('throws ExternalApiError when upstream provider fails', async () => {
    server.use(
      http.get('https://api.vatcomply.com/rates', () => {
        return new HttpResponse(null, { status: 503 });
      })
    );

    await expect(currencyService.getExchangeRates('USD'))
      .rejects.toThrow(ExternalApiError);
  });

  it('handles unknown currencies by falling back to the code as name', async () => {
     server.use(
      http.get('https://api.vatcomply.com/rates', () => {
        return HttpResponse.json({
          date: '2025-08-08',
          base: 'USD',
          rates: { WOW: 1.23 }
        });
      })
    );

    const result = await currencyService.getExchangeRates('USD');
    const wow = result.rates.find(r => r.code === 'WOW');
    expect(wow?.name).toBe('WOW');
  });
});
