import React from 'react';
import { Info, AlertCircle } from 'lucide-react';
import { getRates, getCurrencies } from '../lib/currency';
import { formatCurrency } from '../utils/currencyUtils';

interface ConversionResultProps {
  amount: number;
  from: string;
  to: string;
}

export default async function ConversionResult({ amount, from, to }: ConversionResultProps) {
  try {
    const [data, currencies] = await Promise.all([
      getRates(from),
      getCurrencies()
    ]);

    const exchangeRate = data.ratesRecord[to] || 0;
    const inverseRate = exchangeRate > 0 ? (1 / exchangeRate) : 0;
    const convertedAmount = amount * exchangeRate;

    return (
      <div className="flex flex-col md:flex-row justify-between items-center gap-12 pt-8 border-t border-gray-100">
        <div className="flex-1 text-center md:text-left" aria-live="polite">
          <h2 className="text-3xl font-bold mb-1 text-text-muted">
            {amount.toFixed(2)} {currencies[from]?.name || from} =
          </h2>
          <h2 className="text-4xl md:text-5xl font-black mb-6 text-brand-navy">
            {formatCurrency(convertedAmount, to)} {currencies[to]?.name || to}
          </h2>
          <div className="space-y-1">
            <p className="text-sm text-text-muted font-medium">
              1 {from} = {exchangeRate.toFixed(6)} {to}
            </p>
            <p className="text-sm text-text-muted opacity-60">
              1 {to} = {inverseRate.toFixed(6)} {from}
            </p>
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-[#e1e1ff] p-6 rounded-xl border border-[#d1d1ff] max-w-sm">
          <div className="flex gap-3">
            <Info size={20} className="text-brand-purple shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-gray-500 leading-relaxed">
              We use the mid-market rate for our Converter. This is for informational purposes only. You won&apos;t receive this rate when sending money.
            </p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-xl flex gap-4 text-red-700 items-center">
        <AlertCircle size={24} />
        <div>
          <p className="font-bold">Sync Error</p>
          <p className="text-sm opacity-80">Unable to fetch the latest market rates for {from}. Please try again later.</p>
        </div>
      </div>
    );
  }
}
