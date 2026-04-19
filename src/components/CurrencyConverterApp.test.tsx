import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { render, screen, waitFor } from '@testing-library/react';
import CurrencyConverterApp from '@/components/CurrencyConverterApp';
import Providers from '@/app/providers';
import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import React from 'react';

// 1. Configure MSW (Mock Service Worker) for BFF endpoint
const server = setupServer(
  http.get('/api/exchange', ({ request }) => {
    return HttpResponse.json({
      base: 'USD',
      date: '2025-08-08',
      rates: [
        { code: 'USD', rate: 1, name: 'US Dollar', symbol: '$' },
        { code: 'EUR', rate: 0.85, name: 'Euro', symbol: '€' }
      ]
    });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('CurrencyConverter Integration', () => {
  it('shows loading state and then renders conversion result', async () => {
    render(
      <Providers>
        <CurrencyConverterApp />
      </Providers>
    );

    // Verify initial loading state or presence of key elements
    expect(screen.getByText(/Amount/i)).toBeInTheDocument();

    // Wait for the mock API response to be processed
    await waitFor(() => {
      // The new UI uses "=" instead of "equals" according to the PDF design
      const resultElement = screen.getByText(/US Dollar =/i);
      expect(resultElement).toBeInTheDocument();
    }, { timeout: 3000 });

    // Verify formatted result
    expect(screen.getByText(/0.85/)).toBeInTheDocument();
  });
});
