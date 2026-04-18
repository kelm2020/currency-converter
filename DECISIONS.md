# Architectural & Design Decisions

## 1. Aesthetic Methodology (Bohemia Web Branding)
- **Color Palette**: Strictly adhered to #ed7472 (Primary), #FFD700 (Accent), and #303841 (Background).
- **Design Patterns**: Used Glassmorphism (`backdrop-blur-xl`) for main containers to create depth on the dark background. Implemented "Bento Box" layouts for the sidebar to provide auxiliary information without cluttering the main logic.
- **Typography**: Paired "Inter" for body copy (legibility) with "Outfit" (simulated via sans fallback) for display headings to give a technical yet premium feel.

## 2. Technical Implementation (Resilient Core)
- **API Strategy**: Switched from standard `fetch` to **TanStack Query v5** to implement resilient data fetching, automated caching (staleTime), and background syncing.
- **Validation**: Integrated **Zod** for runtime schema validation. This ensures the data contract from VatComply is strictly followed before entering the React state.
- **State Management**: Migrated from `useState` to a `useReducer` pattern in the main container. This centralizes the converter logic (amount, from/to currency) and ensures predictable state transitions.
- **Layered Architecture**: Separated concerns into specialized layers:
    - **Services**: Pure fetch logic with Zod validation.
    - **Hooks**: Custom `useCurrencyData` hook for orchestration.
    - **Utilities**: Pure functions for math and formatting.
- **Quality Assurance**: Implemented **TDD** using **Vitest**. Critical business logic like `convertCurrency` is unit-tested.

## 3. UX & Accessibility (a11y)
- **Labeling**: Every interactive element is properly labeled for screen readers.
- **Feedback**: Used `aria-live` regions to announce conversion results as they change.
- **Semantic HTML**: Ensured proper usage of roles and landmarks to navigate the "App Cambio" efficiently.
- **UX Clarity**: Enhanced currency dropdowns to display both the currency code and full name (e.g., "USD - US Dollar") to provide immediate context and reduce ambiguity for users.

## 4. Backend For Frontend (BFF) & Resilience
- **Architecture**: Migrated to **Next.js (App Router)** to unify the frontend and BFF in a single process. API Route Handlers in `src/app/api/` serve as the backend.
- **Data Transformation**: The BFF handles heavy logic, joining rates with metadata and returning a clean array `[{ code, rate, name, symbol }]`.
- **Multi-Layered Fallback Mechanism**:
    - **Tier 1 (Disk Cache)**: Uses Node.js `fs` to persist successful responses in `.cache/`.
    - **Tier 2 (Stale-while-revalidate)**: Leverages Next.js fetch cache and HTTP headers.
    - **Tier 3 (Static Defaults)**: Hardcoded core currencies provide emergency continuity.
- **Future Proofing**: Architecture is ready for API Key injection via `.env`.

## 5. Local Development Workflow
- **Spec-Driven Development**: The app follows a modular structure suitable for local maintenance and easy Webflow migration.
- **Quality**: Integrated **Vitest** for unit testing of core utils.
- **Tooling**: Pure Tailwind CSS for local compilation, ensuring no external CDN dependencies for styling.
