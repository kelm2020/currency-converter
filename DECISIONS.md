# Architectural & Design Decisions

## 1. Aesthetic Methodology
- **Visual Identity**: Focused on a professional "Modern SaaS" aesthetic using a deep navy and vibrant purple palette to convey trust and technological precision.
- **Design Patterns**: Implemented focused layouts that prioritize data clarity. Used subtle depth through shadows and specialized card structures to organize currency information logically.
- **Typography**: Optimized for legibility at all scales using the "Inter" typeface, balanced with distinct weights to establish a clear information hierarchy.

## 2. Technical Implementation (Resilient Core)
- **API Strategy**: Integrated a custom backend-for-frontend (BFF) to orchestration data from VatComply, ensuring resilient data fetching and automated transformations.
- **State Management**: Utilized the `useReducer` pattern to encapsulate complex converter state transitions (amounts, currency pairs), ensuring predictable UI updates.
- **Layered Architecture**: Strictly separated concerns into:
    - **Services**: Type-safe API integration using Zod.
    - **Hooks**: Reactive data orchestration.
    - **Utilities**: Functional core for formatting and calculation.
- **Resilience**: Implemented a multi-tier fallback system (RAM -> Disk Cache -> Default Snapshot) to maintain service availability even during upstream outages.

## 3. UX & Accessibility (a11y)
- **Labeling**: Every interactive element is properly labeled for screen readers.
- **Feedback**: Used `aria-live` regions to announce conversion results as they change.
- **Semantic HTML**: Ensured proper usage of roles and landmarks to navigate the application efficiently.

## 4. Backend For Frontend (BFF) & Resilience
- **Architecture**: Implemented a BFF using Express nodes. This layer handles the heavy lifting of joining rates and currency metadata.
- **Data Transformation**: The BFF transforms the flat exchange rates API response into a rich array of objects `[{ code, rate, name, symbol }]`, conforming to the frontend's needs.
- **Multi-Layered Fallback Mechanism**:
    - **Tier 1 (Disk Cache)**: Every successful API response is persisted to a local `.cache/` directory on the server.
    - **Tier 2 (Stale-while-revalidate)**: Implemented aggressive caching headers to serve stale content while updating in the background.
    - **Tier 3 (Static Defaults)**: In case of total API/Cache failure, the BFF serves a pre-defined set of major currencies (USD, EUR, GBP) to ensure UI continuity.
- **Resilience & Validation**: Used **Zod** on the server to validate both incoming query parameters and external API responses before any transformation occurs.
- **Performance**: Implemented `Cache-Control` headers to reduce external API pressure.

## 5. Spec-Driven Development
- The app follows a strictly modular structure, separating types, services, and UI components. 
- Developed with portability in mind: components are contained and use class-based styling that ensures maintainability across different environments.

## 6. React 19 & Next.js Evolution (Server-First Refactor)

Moved the application towards a **Next.js 15+ / React 19** native architecture to leverage modern performance patterns:

- **Server-Side Data Orchestration**: Deprecated the internal BFF endpoints (`/api/*`) in favor of direct server-side logic (`src/lib/currency.ts`). This reduces internal network latency and moves sensitive or heavy logic out of the client bundle.
- **Streaming & Suspense (UX)**: Implemented localized **Streaming**. The core UI (Form) is static/interactible immediately, while the data-dependent areas (Results) are wrapped in `<Suspense>`, providing a non-blocking experience while the server fetches market rates.
- **Server Components by Default**: Most of the application now resides in Server Components. Only the interactive form elements use `'use client'`, significantly reducing the initial JavaScript payload.
- **Progressive Enhancement (URL as State)**: Shifted state management from `useReducer` to **URL Search Parameters**. This ensures:
    - **Persistence**: Refreshes or sharing links preserves the exact conversion state.
    - **SEO**: Resulting pages are fully crawlable with pre-rendered data.
    - **Resilience**: The app remains functional via standard form submissions even if hydration is delayed.
- **Strict Architecture Alignment**: 
    - **Unified Type Safety**: Shared inferred **Zod** types (`CurrenciesData`) between the server-side data library (`src/lib/currency.ts`) and client-side components (`src/components/ConverterForm.tsx`) to guarantee build-time safety.
    - **Zero-Internal-Network Overhead**: By deleting the `/api/` directory entirely, we eliminated internal `fetch()` overhead, moving orchestration directly into the React component render tree.
- **Optimistic UI (Completed)**: Utilized native Next.js navigation with `scroll: false` to provide instantaneous feedback during value entries.

## 7. Spec-Driven Enterprise Architecture (Hybrid Professional Model)

Refactored the application into a robust, 4-layered "Spec-Driven" architecture to ensure maximum scalability and developer experience (DX):

- **Tier 1: Data Contracts (`src/lib/validations/`)**: Established a "Source of Truth" using **Zod**. Every data structure (API responses, internal state) is strictly validated at the boundaries, providing automated type synchronization and "Fail-Fast" security.
- **Tier 2: Advanced BFF (`src/app/api/exchange/`)**: Re-instituted a dedicated Route Handler as an **Orchestration Layer**.
    - **Payload Optimization**: Flat key-value pairs are transformed into UI-optimized arrays.
    - **Caching (SWR)**: Leverages Next.js `revalidate` and custom headers for high-performance data serving.
- **Tier 3: Business Logic & Async State (`src/hooks/`)**: Centralized application logic in a custom hook `useCurrencyConverter`.
    - Integrated **TanStack Query (React Query)** for industry-standard state management, handling caching, retries, and loading/error states out of the box.
- **Tier 4: Polished UI Components (`src/components/`)**:
    - **Internationalization**: Implemented `Intl.NumberFormat` for precise, localized currency display.
    - **Design Consistency**: Followed a 24pt grid system with Tailwind CSS, utilizing high-contrast typography and subtle `motion/react` animations for a "Premium OS" feel.
- **Developer Experience (DX)**: Configured **TSConfig Path Aliases** (`@/*` -> `src/*`) and `baseUrl` to ensure clean imports and standardized project navigation.

## 8. Quality Assurance & Resilient Testing (SDET Approach)

Implemented a multi-layered testing strategy to guarantee the stability of the financial logic and UI integrity:

- **Unified Logic & Integration Strategy (Vitest + MSW)**:
    - **Choice of Runner**: Selected **Vitest** for its high speed and seamless integration with the Vite ecosystem, replacing legacy testing runners.
    - **API Mocking**: Integrated **Mock Service Worker (MSW)** to intercept network requests at the application boundary, allowing for deterministic integration tests of the `CurrencyConverterApp` without hitting actual production APIs.
    - **JSX Parsing Fix**: To resolve the "JSX: preserve" conflict common in Next.js projects, a dedicated `vitest.config.ts` was created with `esbuild` overrides (`jsx: 'react-jsx'`) and `jsxRuntime: 'automatic'`, ensuring proper parsing of `.tsx` files during test execution.
- **End-to-End Orchestration (Playwright)**:
    - **Choice of Tool**: **Playwright** was selected for its superior reliability and speed in validating complex user journeys (e.g., inputting amounts, swapping currencies, and verifying precise formatting).
    - **Tool Isolation**: Configured strict `include`/`exclude` patterns in the Vitest configuration to prevent Vitest from attempting to execute Playwright `.spec.ts` files, eliminating cross-tool runtime errors.
## 9. Enterprise Refinement & Observability (Staff Architect Implementation)

Transformed the repository into a high-resiliency ecosystem focused on observability and standardized communications:

- **BFF Standardization (RFC 7807)**: Implemented a higher-order component `withErrorHandler` in the API layer. All server-side exceptions now follow the **RFC 7807 "Problem Details"** specification, ensuring that errors are machine-readable, consistent, and rich in context (severity, error codes, instance data).
- **Advanced Core Observability**: Created a custom `logger.ts` module optimized for AI context. It captures trace stacks and metadata, facilitating rapid troubleshooting by developers or LLM agents.
- **Enterprise Error Boundaries**: Implemented a global `error.tsx` boundary. It integrates with the centralized logger and provides users with a graceful recovery "Home" path and a unique "Error Digest" for technical support.
- **Local-First Resilience**: Added **React Query Persister** (using LocalStorage) to enable offline caching. The app can now render conversion results using the last known successful data even when network connection is severed.
- **Visual Assurance & Accessibility**: 
    - **Storybook + a11y**: Integrated Storybook with the `@storybook/addon-a11y` plugin to perform automated accessibility audits on individual components, ensuring WCAG 2.1 compliance.
    - **Security Headers**: Injected strict security headers (CSP, HSTS, XSS-Protection) in `next.config.ts`, though strictly balanced with iframe compatibility requirements.

## 10. Architectural Pivot: Routing Rollback & Iframe Compatibility

After an enterprise-scale refactor to implement Internationalization (i18n), a critical technical constraint was identified regarding the **AI Studio Preview** environment:

- **Decision**: Performed a full architectural rollback of dynamic locale routing (`src/app/[locale]`) and `next-intl` middleware.
- **Rationale**: The dynamic segment-based routing structure created 404 conflicts within the restricted AI Studio iframe environment, which expects predictable root-level path resolution.
- **Preservation of Value**: While the routing layer was flattened back to standard Next.js paths, 100% of the **Enterprise Infrastructure** (Logger, RFC Exceptions, Query Persistence, and Security Headers) was preserved and successfully integrated into the flat routing model.
- **Compatibility First**: Removed `X-Frame-Options: SAMEORIGIN` and refined `Content-Security-Policy` to allow the application to be embedded and previewed seamlessly without compromising cross-site security.
