import { useQuery } from '@tanstack/react-query';
import { currencyService } from '../services/currencyService';

/**
 * Custom hook to fetch and manage currency data using React Query.
 */
export const useCurrencyData = (fromCurrency: string) => {
  const currenciesQuery = useQuery({
    queryKey: ['currencies'],
    queryFn: () => currencyService.getCurrencies(),
    staleTime: 1000 * 60 * 60, // 1 hour for currency list
  });

  const ratesQuery = useQuery({
    queryKey: ['rates', fromCurrency],
    queryFn: () => currencyService.getRates(fromCurrency),
    enabled: !!fromCurrency,
    staleTime: 1000 * 60 * 5, // 5 minutes for rates
  });

  const ratesRecord = (ratesQuery.data?.rates || []).reduce((acc, curr) => {
    acc[curr.code] = curr.rate;
    return acc;
  }, {} as Record<string, number>);

  return {
    currencies: currenciesQuery.data || {},
    rates: ratesRecord,
    isLoading: currenciesQuery.isLoading || ratesQuery.isLoading,
    error: currenciesQuery.error || ratesQuery.error,
    lastUpdated: ratesQuery.data?.date,
  };
};
