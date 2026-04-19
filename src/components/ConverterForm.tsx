'use client';

import React from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { ArrowRightLeft } from 'lucide-react';
import { useCallback } from 'react';

import { CurrenciesData } from '../lib/currency';

interface ConverterFormProps {
  currencies: CurrenciesData;
  initialValues: {
    amount: number;
    from: string;
    to: string;
  };
}

export default function ConverterForm({ currencies, initialValues }: ConverterFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);
      return params.toString();
    },
    [searchParams]
  );

  const updateParam = (name: string, value: string) => {
    router.replace(`${pathname}?${createQueryString(name, value)}`, { scroll: false });
  };

  const handleSwap = () => {
    const params = new URLSearchParams(searchParams.toString());
    const currentFrom = params.get('from') || 'USD';
    const currentTo = params.get('to') || 'EUR';
    
    params.set('from', currentTo);
    params.set('to', currentFrom);
    
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-7 gap-6 items-end mb-12">
      <div className="md:col-span-2 space-y-2">
        <label htmlFor="amount-input" className="block text-sm font-bold text-text-muted">Amount</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">$</span>
          <input
            id="amount-input"
            type="number"
            min="0"
            step="0.01"
            defaultValue={initialValues.amount}
            onChange={(e) => updateParam('amount', e.target.value)}
            placeholder="0.00"
            className="w-full border border-gray-300 rounded p-2.5 pl-7 focus:ring-2 focus:ring-brand-purple outline-none transition-all font-semibold"
          />
        </div>
      </div>

      <div className="md:col-span-2 space-y-2">
        <label htmlFor="from-currency" className="block text-sm font-bold text-text-muted">From</label>
        <select
          id="from-currency"
          value={initialValues.from}
          onChange={(e) => updateParam('from', e.target.value)}
          className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-brand-purple outline-none appearance-none bg-white cursor-pointer font-medium"
        >
          {Object.keys(currencies).map(code => (
            <option key={code} value={code}>{currencies[code].name}</option>
          ))}
        </select>
      </div>

      <div className="flex justify-center pb-1">
        <button
          onClick={handleSwap}
          className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-brand-purple hover:bg-gray-100 transition-all active:scale-90 shadow-sm"
          aria-label="Swap currencies"
        >
          <ArrowRightLeft size={18} />
        </button>
      </div>

      <div className="md:col-span-2 space-y-2">
        <label htmlFor="to-currency" className="block text-sm font-bold text-text-muted">To</label>
        <select
          id="to-currency"
          value={initialValues.to}
          onChange={(e) => updateParam('to', e.target.value)}
          className="w-full border border-gray-300 rounded p-2.5 focus:ring-2 focus:ring-brand-purple outline-none appearance-none bg-white cursor-pointer font-medium"
        >
          {Object.keys(currencies).map(code => (
            <option key={code} value={code}>{currencies[code].name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
