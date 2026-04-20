import { createGetExchangeSnapshot } from '@/domain/use-cases/get-exchange-snapshot';
import { logger } from '@/infrastructure/adapters/console-logger';
import { VatComplyExchangeRatesProvider } from '@/infrastructure/adapters/vatcomply-exchange-rates-provider';
import { ZodSchemaValidator } from '@/infrastructure/adapters/zod-schema-validator';

export function createExchangeContainer(fetcher: typeof fetch = fetch) {
  const schemaValidator = new ZodSchemaValidator();
  const exchangeRatesProvider = new VatComplyExchangeRatesProvider({
    fetcher,
    schemaValidator,
  });

  return {
    logger,
    schemaValidator,
    exchangeRatesProvider,
    getExchangeSnapshot: createGetExchangeSnapshot({
      exchangeRatesProvider,
      logger,
    }),
  };
}

export const exchangeContainer = createExchangeContainer();
