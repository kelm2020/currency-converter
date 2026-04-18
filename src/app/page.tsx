'use client';

import { useReducer, useCallback } from 'react';
import { ArrowRightLeft, Info, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { useCurrencyData } from '../hooks/useCurrencyData';
import { convertCurrency, formatCurrency } from '../utils/currencyUtils';
import { cn } from '../utils/designUtils';

type ConverterState = {
  amount: number;
  fromCurrency: string;
  toCurrency: string;
};

type ConverterAction =
  | { type: 'SET_AMOUNT'; payload: number }
  | { type: 'SET_FROM_CURRENCY'; payload: string }
  | { type: 'SET_TO_CURRENCY'; payload: string }
  | { type: 'SWAP_CURRENCIES' };

const initialState: ConverterState = {
  amount: 1.00,
  fromCurrency: 'USD',
  toCurrency: 'EUR',
};

function converterReducer(state: ConverterState, action: ConverterAction): ConverterState {
  switch (action.type) {
    case 'SET_AMOUNT':
      return { ...state, amount: action.payload };
    case 'SET_FROM_CURRENCY':
      return { ...state, fromCurrency: action.payload };
    case 'SET_TO_CURRENCY':
      return { ...state, toCurrency: action.payload };
    case 'SWAP_CURRENCIES':
      return { ...state, fromCurrency: state.toCurrency, toCurrency: state.fromCurrency };
    default:
      return state;
  }
}

const Skeleton = ({ className }: { className?: string }) => (
  <motion.div
    initial={{ opacity: 0.3 }}
    animate={{ opacity: [0.3, 0.5, 0.3] }}
    transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
    className={cn("bg-gray-200 rounded", className)}
  />
);

export default function Home() {
  const [state, dispatch] = useReducer(converterReducer, initialState);
  const { currencies, rates, isLoading, error, lastUpdated } = useCurrencyData(state.fromCurrency);

  const handleAmountChange = useCallback((value: string) => {
    const num = parseFloat(value) || 0;
    dispatch({ type: 'SET_AMOUNT', payload: Math.max(0, num) });
  }, []);

  const exchangeRate = rates[state.toCurrency] || 0;
  const inverseRate = exchangeRate > 0 ? (1 / exchangeRate) : 0;
  const convertedAmount = convertCurrency(state.amount, exchangeRate);

  return (
    <div className="min-h-screen bg-bg-light font-sans text-text-main">
      {/* Top Navbar */}
      <nav className="h-12 bg-brand-navy flex items-center px-4 md:px-20 text-white font-bold text-sm">
        Currency Converter
      </nav>

      {/* Hero Banner Area */}
      <div className="bg-brand-purple h-64 flex flex-col items-center justify-center text-white px-4 relative">
        <h1 className="text-xl md:text-3xl font-bold mb-12 text-center" aria-live="polite">
          {state.amount.toFixed(2)} {state.fromCurrency} to {state.toCurrency} - Convert {currencies[state.fromCurrency]?.name || state.fromCurrency} to {currencies[state.toCurrency]?.name || state.toCurrency}
        </h1>
      </div>

      {/* Converter Card */}
      <div className="max-w-6xl mx-auto -mt-24 px-4 relative z-10 pb-20">
        <div className="bg-white rounded-lg shadow-xl p-8 md:p-12">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex gap-3 text-red-700 text-sm" role="alert">
              <AlertCircle size={20} className="shrink-0" />
              <p>Failed to sync market rates. Showing cached or offline values.</p>
            </div>
          )}

          {/* Controls Row */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-6 items-end mb-12">
            <div className="md:col-span-2 space-y-2">
              <label htmlFor="amount-input" className="block text-sm font-bold text-text-muted">Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true">$</span>
                <input
                  id="amount-input"
                  type="number"
                  min="0"
                  step="0.01"
                  value={state.amount === 0 ? '' : state.amount}
                  onChange={(e) => handleAmountChange(e.target.value)}
                  placeholder="0.00"
                  className="w-full border border-gray-300 rounded p-2.5 pl-7 focus:ring-2 focus:ring-brand-purple focus:border-transparent outline-none transition-all font-semibold"
                />
              </div>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label htmlFor="from-currency" className="block text-sm font-bold text-text-muted">From</label>
              <select
                id="from-currency"
                value={state.fromCurrency}
                onChange={(e) => dispatch({ type: 'SET_FROM_CURRENCY', payload: e.target.value })}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-brand-purple outline-none appearance-none bg-white cursor-pointer font-medium"
              >
                {Object.keys(currencies).length > 0 ? (
                  Object.keys(currencies).map(code => (
                    <option key={code} value={code}>{currencies[code].name}</option>
                  ))
                ) : (
                  <option value={state.fromCurrency}>{state.fromCurrency}</option>
                )}
              </select>
            </div>

            <div className="flex justify-center pb-1">
              <button
                onClick={() => dispatch({ type: 'SWAP_CURRENCIES' })}
                className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-brand-purple hover:bg-gray-100 transition-all active:scale-90"
                aria-label="Swap from and to currencies"
              >
                <ArrowRightLeft size={18} />
              </button>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label htmlFor="to-currency" className="block text-sm font-bold text-text-muted">to</label>
              <select
                id="to-currency"
                value={state.toCurrency}
                onChange={(e) => dispatch({ type: 'SET_TO_CURRENCY', payload: e.target.value })}
                className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-brand-purple outline-none appearance-none bg-white cursor-pointer font-medium"
              >
                {Object.keys(currencies).length > 0 ? (
                  Object.keys(currencies).map(code => (
                    <option key={code} value={code}>{currencies[code].name}</option>
                  ))
                ) : (
                  <option value={state.toCurrency}>{state.toCurrency}</option>
                )}
              </select>
            </div>
          </div>

          {/* Result Area */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-12 border-gray-100">
            <div className="flex-1 text-center md:text-left" aria-live="polite">
              {isLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-8 w-48" />
                  <Skeleton className="h-12 w-64" />
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-bold mb-1 text-text-muted">
                    {state.amount.toFixed(2)} {currencies[state.fromCurrency]?.name || state.fromCurrency} =
                  </h2>
                  <h2 className="text-4xl md:text-5xl font-black mb-6 text-brand-navy">
                    {formatCurrency(convertedAmount, state.toCurrency)} {currencies[state.toCurrency]?.name || state.toCurrency}
                  </h2>
                  <div className="space-y-1">
                    <p className="text-sm text-text-muted font-medium">
                      1 {state.fromCurrency} = {exchangeRate.toFixed(6)} {state.toCurrency}
                    </p>
                    <p className="text-sm text-text-muted opacity-60">
                      1 {state.toCurrency} = {inverseRate.toFixed(6)} {state.fromCurrency}
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Info Box */}
            <div className="bg-[#eef2ff] p-6 rounded-xl border border-[#e0e7ff] max-w-sm">
              <div className="flex gap-3">
                <Info size={20} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-sm text-[#4338ca] leading-relaxed">
                  We use the mid-market rate for our Converter. This is for informational purposes only. You won't receive this rate when sending money.
                </p>
              </div>
            </div>
          </div>

          {/* Card Footer Detail */}
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${error ? 'bg-red-400' : 'bg-green-400'}`} />
              <span className="text-[10px] uppercase tracking-widest font-bold text-text-muted opacity-50">
                Data Status: {error ? 'Offline Cache' : 'Real-time Linked'}
              </span>
            </div>
            <div className="text-xs text-brand-purple font-bold">
              {currencies[state.fromCurrency]?.name || state.fromCurrency} to {currencies[state.toCurrency]?.name || state.toCurrency} conversion — Last updated {lastUpdated || 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
