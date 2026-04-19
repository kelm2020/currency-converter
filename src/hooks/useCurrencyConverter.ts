'use client';

import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExchangeResponseSchema, type ExchangeResponse } from '@/lib/validations/currencySchema';

/**
 * Custom hook to manage currency conversion logic and state.
 * Uses TanStack Query for caching and sync state.
 */
export function useCurrencyConverter() {
  const [amount, setAmount] = useState<number>(1);
  const [from, setFrom] = useState<string>('USD');
  const [to, setTo] = useState<string>('EUR');

  // Fetch data from our BFF
  const { data, isLoading, isError, error } = useQuery<ExchangeResponse>({
    queryKey: ['exchange', from],
    queryFn: async () => {
      const res = await fetch(`/api/exchange?base=${from}`);
      if (!res.ok) throw new Error('BFF fetch failed');
      const json = await res.json();
      return ExchangeResponseSchema.parse(json);
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Calculate result based on local state and fetched data
  const result = useMemo(() => {
    if (!data) return 0;
    const targetRate = data.rates.find(r => r.code === to);
    return targetRate ? amount * targetRate.rate : 0;
  }, [data, to, amount]);

  const currencies = useMemo(() => {
    return data?.rates || [];
  }, [data]);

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
    result,
    currencies,
    isLoading,
    isError,
    error,
    handleSwap,
    lastUpdated: data?.date,
    baseCurrency: data?.base
  };
}
