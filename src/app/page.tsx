import { Suspense } from 'react';
import { getCurrencies } from '../lib/currency';
import ConverterForm from '../components/ConverterForm';
import ConversionResult from '../components/ConversionResult';
import AnimatedCard from '../components/AnimatedCard';

const ResultSkeleton = () => (
  <div className="flex flex-col md:flex-row justify-between items-center gap-12 pt-8 border-t border-gray-100">
    <div className="flex-1 w-full space-y-4">
      <div className="h-8 w-48 bg-gray-100 rounded animate-pulse" />
      <div className="h-14 w-64 bg-gray-200 rounded animate-pulse" />
      <div className="space-y-2 pt-2">
        <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
        <div className="h-4 w-32 bg-gray-100 rounded animate-pulse" />
      </div>
    </div>
    <div className="w-full max-w-sm h-32 bg-blue-50/50 rounded-xl border border-blue-100/50" />
  </div>
);

export default async function Home(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  
  const amount = parseFloat(searchParams.amount as string) || 1.00;
  const fromCurrency = (searchParams.from as string) || 'USD';
  const toCurrency = (searchParams.to as string) || 'EUR';

  // Always fetch currencies since they are cached and small
  const currencies = await getCurrencies();

  const fromName = currencies[fromCurrency]?.name || fromCurrency;
  const toName = currencies[toCurrency]?.name || toCurrency;
  const displayAmount = amount === 1 ? '1' : amount.toFixed(2);

  return (
    <div className="min-h-screen bg-bg-light font-sans text-text-main">
      {/* Top Navbar */}
      <nav className="h-12 bg-brand-navy flex items-center px-4 md:px-20 text-white font-bold text-sm">
        Currency Converter (Server-First)
      </nav>

      {/* Hero Banner Area */}
      <div className="bg-brand-purple h-64 flex flex-col items-center justify-center text-white px-4 relative">
        <h1 className="text-xl md:text-3xl font-bold mb-12 text-center max-w-4xl">
          {displayAmount} {fromCurrency} to {toCurrency} — Convert {fromName} to {toName}
        </h1>
      </div>

      {/* Converter Card */}
      <div className="max-w-6xl mx-auto -mt-24 px-4 relative z-10 pb-20">
        <AnimatedCard triggerKey={`${fromCurrency}-${toCurrency}-${amount}`}>
          <ConverterForm 
            currencies={currencies} 
            initialValues={{ amount, from: fromCurrency, to: toCurrency }} 
          />

          <Suspense key={`${fromCurrency}-${toCurrency}-${amount}`} fallback={<ResultSkeleton />}>
             <ConversionResult amount={amount} from={fromCurrency} to={toCurrency} />
          </Suspense>

          {/* Footer Detail */}
          <div className="mt-12 pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400" />
              <span className="text-[10px] uppercase tracking-widest font-bold text-text-muted opacity-50">
                Server-Streaming Active
              </span>
            </div>
          </div>
        </AnimatedCard>
      </div>
    </div>
  );
}
