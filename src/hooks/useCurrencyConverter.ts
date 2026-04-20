'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { CurrencyRate } from '@/domain/entities/exchange-snapshot';
import { convertCurrency } from '@/domain/use-cases/convert-currency';
import {
  ExchangeResponseSchema,
  ProblemDetailsSchema,
  type ExchangeRate,
  type ExchangeResponse,
} from '@/infrastructure/contracts/exchange-api';
import { ZodSchemaValidator } from '@/infrastructure/adapters/zod-schema-validator';

const schemaValidator = new ZodSchemaValidator();
const exchangeResponseParser = ExchangeResponseSchema as {
  parse(input: unknown): ExchangeResponse;
};

function getErrorMessage(payload: unknown): string {
  const parsedError = ProblemDetailsSchema.safeParse(payload);

  if (parsedError.success) {
    return parsedError.data.detail;
  }

  return 'Market connection lost';
}

interface UseCurrencyConverterResult {
  amount: number;
  setAmount: (value: number) => void;
  from: string;
  setFrom: (value: string) => void;
  to: string;
  setTo: (value: string) => void;
  result: number;
  exchangeRate: number;
  inverseRate: number;
  currencies: ExchangeRate[];
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  errorMessage: string | null;
  handleSwap: () => void;
  lastUpdated?: string;
  baseCurrency?: string;
}

/**
 * Client-side orchestration hook.
 * UI state stays in React while business rules come from the domain layer.
 */
export function useCurrencyConverter(): UseCurrencyConverterResult {
  const [amount, setAmount] = useState<number>(1);
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('EUR');

  const { data, isLoading, isError, error } = useQuery<ExchangeResponse>({
    queryKey: ['exchange', from],
    queryFn: async () => {
      const res = await fetch(`/api/exchange?base=${from}`);
      const payload: unknown = await res.json();

      if (!res.ok) {
        throw new Error(getErrorMessage(payload));
      }

      return schemaValidator.parse<ExchangeResponse>(exchangeResponseParser, payload);
    },
    staleTime: 1000 * 60 * 5,
  });

  const currencies = useMemo<ExchangeRate[]>(() => {
    return data?.rates ?? [];
  }, [data?.rates]);

  const conversionQuote = useMemo(() => {
    return convertCurrency({
      amount,
      targetCurrency: to,
      rates: currencies as readonly CurrencyRate[],
    });
  }, [amount, currencies, to]);

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  return {
    amount,
    setAmount,
    from,
    setFrom,
    to,
    setTo,
    result: conversionQuote.convertedAmount,
    exchangeRate: conversionQuote.exchangeRate,
    inverseRate: conversionQuote.inverseRate,
    currencies,
    isLoading,
    isError,
    error,
    errorMessage: error instanceof Error ? error.message : null,
    handleSwap,
    lastUpdated: data?.timestamp,
    baseCurrency: data?.base,
  };
}
