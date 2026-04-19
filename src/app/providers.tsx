'use client';

import { QueryClient } from '@tanstack/react-query';
import { useState, ReactNode } from 'react';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { createSyncStoragePersister } from '@tanstack/query-sync-storage-persister';
import { Toaster } from 'sonner';

/**
 * Enterprise Providers Configuration
 * Includes: React Query, Persistence Layer (IndexedDB), and Toast System.
 */
export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5, // 5 minutes
        gcTime: 1000 * 60 * 60 * 24, // 24 hours
        retry: 2,
      },
    },
  }));

  // Browser-only persister using LocalStorage or IndexedDB
  const persister = typeof window !== 'undefined' 
    ? createSyncStoragePersister({
        storage: window.localStorage,
        key: 'CURRENCY_CONVERTER_OFFLINE_CACHE',
      })
    : undefined;

  return (
    <PersistQueryClientProvider 
      client={queryClient} 
      persistOptions={persister ? { persister } : undefined}
    >
      {children}
      <Toaster 
        position="top-right" 
        richColors 
        closeButton 
        theme="light"
      />
    </PersistQueryClientProvider>
  );
}
