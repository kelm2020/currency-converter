# Project: Professional Currency Converter (Spec-Driven Design)

## 🏗 Architecture Layers

This project implements a clean, production-ready architecture designed for scalability and maintainability, following a strictly layered structure.

### 1. Data Contracts (`src/lib/validations/currencySchema.ts`)
Uses **Zod** to define schemas for upstream API payloads and internal data structures. 
- **Type Safety**: Generates TypeScript types directly from schemas for 100% synchronization.
- **Fail-Fast**: Ensures that only validated data enters the system, preventing runtime crashes due to unexpected external API changes.

### 2. Backend For Frontend - BFF (`src/app/api/exchange/route.ts`)
A dedicated Route Handler that serves as the "Orchestration Layer":
- **Orchestration**: Consumes and merges data from multiple external sources (VatComply Rates & Currencies).
- **Transformation**: Transforms complex key-value objects into UI-optimized arrays: `{ code, rate, name, symbol }`.
- **Caching**: Implements SWR (Stale-While-Revalidate) using Next.js `revalidate` options.

### 3. Business Logic Hooks (`src/hooks/useCurrencyConverter.ts`)
Encapsulates all converter logic:
- **State Management**: Handles amount, source, and target currencies.
- **Data Fetching**: Powered by **TanStack Query** for industry-standard caching, loading indicators, and error resilience.

### 4. UI Components (`src/components/CurrencyConverterApp.tsx`)
Professional implementation focusing on:
- **UX**: Minimalist, centered Card design.
- **Precision**: Uses `Intl.NumberFormat` for localized currency display.
- **Animations**: Fluid transitions with `motion/react`.

---

## 🚀 Local Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## 🛠 Troubleshooting

### Type Propagation Errors
If TypeScript doesn't recognize a new currency field:
- Run `npx tsc --noEmit` to verify type integrity.
- Restart the TS Server in your IDE.

### Caching issues
The project uses the Next.js Data Cache. To force a refresh during development, restart the dev server or modify the `revalidate` value in the BFF route.

---

## 🧪 Testing Suite

The project includes a multi-layered testing strategy to ensure reliability:

### 1. Unit & Integration Tests (Vitest)
Executes logic, validation, and component tests using **Vitest** and **MSW**.
```bash
# Run all unit/integration tests
npm run test:unit

# Run tests in UI mode
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### 2. End-to-End Tests (Playwright)
Validates critical user journeys in a real browser environment.
```bash
# 1. Install required browsers (only needed once)
npm run test:e2e:install

# 2. Run E2E tests
# Playwright will automatically start the dev server if it's not already running
npm run test:e2e
```

### Key Test Areas:
- **Contracts**: Zod schemas correctly reject invalid API responses.
- **Formulas**: Conversion logic handles edge cases (zero, rounding, decimals).
- **Interactions**: Inputs only accept numbers; swap logic works as expected.
- **Integration**: Full component flow with mocked API responses.
