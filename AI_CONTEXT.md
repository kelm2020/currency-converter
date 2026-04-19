# AI Context: Currency Converter Platform

> This document provides high-level architectural context for AI agents working on this repository.

## 🏗️ Architecture Overview

The system follows a **BFF (Backend for Frontend)** pattern using Next.js App Router.

- **Frontend:** React (Next.js) + Tailwind CSS + motion/react (Framer Motion).
- **BFF Layer:** Route Handlers in `src/app/api/`. Orchestrates external APIs (VatComply) and enforces data contracts.
- **State Management:** 
  - **Asynchronous:** TanStack Query v5 with IndexedDB persistence.
  - **Synchronous:** React Context/Hooks for UI state.
- **Validation:** Zod is used as the **Single Source of Truth** for internal and external contracts.

## 📁 Project Structure

- `src/lib/validations/`: Data schemas (Zod). All types are inferred from here.
- `src/lib/exceptions.ts`: RFC 7807 compliant error classes.
- `src/lib/api-handler.ts`: Global wrapper for API routes with logging and standardization.
- `src/hooks/`: Business logic logic separation.
- `src/components/`: Atomic UI components.
- `src/lib/logger.ts`: Enterprise observability module.

## 🛡️ Error Handling Strategy

1. **API Layer:** All routes use `withErrorHandler`. Exceptions are logged with full stack context.
2. **Client Layer:** `GlobalError` (Error Boundary) handles root crashes. Component-level errors use `sonner` toasts for feedback.
3. **Validation Layer:** Zod schemas block malformed data at the edges (BFF input/output).

## 🌍 i18n Strategy (Planned)

Using `next-intl`. Locales stored in `messages/`. Default locale: `en`.

## 🛠️ Testing Strategy

- **Unit:** Vitest for logic and schema validation.
- **Integration:** MSW + React Testing Library for component flows.
- **E2E:** Playwright for critical user journeys (Conversion, Swap).

## 🚀 DX Rules for Agents

- **Types:** Never use `any`. Always infer from Zod schemas.
- **Styling:** Tailwind only. Prefer standard design patterns defined in `frontend-design` skill.
- **Accessibility:** Ensure WCAG 2.1 compliance. Use `aria-label` for icons and controls.
- **Performance:** Routes are cached using Next.js `next: { revalidate }`.
