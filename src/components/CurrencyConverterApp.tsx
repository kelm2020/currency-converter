'use client';

import React from 'react';
import { useCurrencyConverter } from '@/hooks/useCurrencyConverter';
import { RefreshCcw, AlertTriangle, ArrowLeftRight, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

/**
 * CurrencyConverterApp
 * Redesigned UI to match the PDF specification.
 * Includes Header, Hero Banner, and centered Calculator Card.
 */
export default function CurrencyConverterApp() {
  const {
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
    handleSwap,
    lastUpdated
  } = useCurrencyConverter();

  const fromCurrencyData = currencies.find(c => c.code === from);
  const toCurrencyData = currencies.find(c => c.code === to);

  const formatWithCode = (val: number, code: string) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(val) + ' ' + code;
  };

  const exchangeRate = result > 0 && amount > 0 ? (result / amount) : 0;
  const inverseRate = exchangeRate > 0 ? (1 / exchangeRate) : 0;

  return (
    <div className="min-h-screen bg-[#f0f2f5] font-sans text-[#2e3333]">
      {/* 1. Navy Top Bar */}
      <nav className="h-12 bg-[#0c102a] flex items-center px-4 md:px-20 text-white font-bold text-sm">
        Currency Converter
      </nav>

      {/* 2. Vibrant Purple Hero Banner */}
      <div className="bg-[#5f37ff] h-64 flex flex-col items-center justify-center text-white px-4 relative">
        <h1 className="text-xl md:text-2xl font-bold mb-12 text-center max-w-4xl tracking-tight">
          {amount.toFixed(amount % 1 === 0 ? 0 : 2)} {from} to {to} — Convert {fromCurrencyData?.name || from} to {toCurrencyData?.name || to}
        </h1>
      </div>

      {/* 3. Centered Calculator Card */}
      <div className="max-w-6xl mx-auto -mt-24 px-4 relative z-10 pb-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-lg shadow-xl p-8 md:p-12 border border-gray-100"
        >
          {/* Inputs Row */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end mb-10">
            {/* Amount */}
            <div className="md:col-span-3 space-y-2">
              <label className="block text-sm font-bold text-[#5c667b]">Amount</label>
              <div className="relative group">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  className="w-full h-12 px-4 bg-white border border-gray-200 rounded-md font-bold focus:ring-2 focus:ring-[#5f37ff] focus:border-transparent outline-none transition-all shadow-sm"
                />
              </div>
            </div>

            {/* From */}
            <div className="md:col-span-4 space-y-2">
              <label className="block text-sm font-bold text-[#5c667b]">From</label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="w-full h-12 px-4 bg-white border border-gray-200 rounded-md font-semibold focus:ring-2 focus:ring-[#5f37ff] outline-none cursor-pointer shadow-sm appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%235c667b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.5em' }}
              >
                {currencies.map(c => (
                  <option key={`from-${c.code}`} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Swap Button */}
            <div className="md:col-span-1 flex justify-center pb-1">
              <button 
                onClick={handleSwap}
                className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 text-[#5f37ff] hover:bg-[#e1e1ff] transition-all active:scale-95 shadow-sm"
                aria-label="Swap currencies"
              >
                <ArrowLeftRight size={18} />
              </button>
            </div>

            {/* To */}
            <div className="md:col-span-4 space-y-2">
              <label className="block text-sm font-bold text-[#5c667b]">to</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full h-12 px-4 bg-white border border-gray-200 rounded-md font-semibold focus:ring-2 focus:ring-[#5f37ff] outline-none cursor-pointer shadow-sm appearance-none"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%235c667b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1.5em' }}
              >
                {currencies.map(c => (
                  <option key={`to-${c.code}`} value={c.code}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Area */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div 
                  key="loading" 
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-3 text-[#5f37ff] py-4"
                >
                  <RefreshCcw className="animate-spin" size={20} />
                  <span className="font-bold">Syncing market rates...</span>
                </motion.div>
              ) : isError ? (
                <div className="flex items-center gap-3 text-red-500 py-4 font-bold">
                  <AlertTriangle size={20} />
                  <span>Market connection lost</span>
                </div>
              ) : (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-1"
                >
                  <p className="text-xl md:text-2xl font-bold text-[#2e3333]">
                    {amount.toFixed(2)} {fromCurrencyData?.name || from} =
                  </p>
                  <h2 className="text-3xl md:text-4xl font-black text-[#0c102a] pb-2">
                    {formatWithCode(result, toCurrencyData?.name || to)}
                  </h2>
                  <p className="text-xs font-bold text-gray-400 mt-2 uppercase tracking-tight">
                    1 {to} = {inverseRate.toFixed(6)} {from}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Info Box */}
            <div className="bg-[#e1e1ff] p-6 rounded-xl border border-[#d1d1ff]">
              <div className="flex gap-3">
                <Info size={16} className="text-[#5f37ff] shrink-0 mt-0.5" />
                <p className="text-[13px] text-gray-500 leading-relaxed">
                  We use the mid-market rate for our Converter. This is for informational purposes only. You won't receive this rate when sending money.
                </p>
              </div>
            </div>
          </div>

          {/* Footer Metadata */}
          <div className="mt-10 pt-4 border-t border-gray-50 flex justify-end">
            <p className="text-[11px] text-gray-400 font-medium italic underline decoration-gray-200">
              {fromCurrencyData?.name} to {toCurrencyData?.name} conversion — Last updated {lastUpdated ? new Date(lastUpdated).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }) + ' UTC' : 'recently'}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
