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
