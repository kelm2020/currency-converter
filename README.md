# Currency Converter

Aplicación de conversión de divisas construida con Next.js App Router, React 19 y una arquitectura hexagonal pensada para resiliencia, DX y colaboración AI-first.

## Architecture & Decisions

### Estado actual del sistema

- El core está desacoplado del framework mediante capas explícitas:
  - `src/domain/`: entidades, puertos y use cases puros.
  - `src/infrastructure/`: adapters concretos para VatComply, Zod y logging.
  - `src/shared/`: errores de aplicación y serialización RFC 7807.
  - `src/services/`: fachadas estables para consumo interno.
  - `src/app/api/`: delivery HTTP con Route Handlers.
  - `src/hooks/` y `src/components/`: UI cliente y orquestación visual.
- La lógica de negocio no depende de React, Next.js ni Zod.
- El contrato público del BFF es estable y tipado: `{ base, timestamp, rates }`.
- Todos los errores de servidor se serializan como `application/problem+json` con `code`, `severity` e `instance`.
- El cliente usa TanStack Query para fetch, caché y persistencia local, mientras el cálculo de conversión vive en el dominio.

### Decisiones técnicas vigentes

- **Arquitectura hexagonal**: los cambios de proveedor o de transporte deberían resolverse con nuevos adapters, no tocando el dominio.
- **Contract-first con Zod**: todo input/output externo se valida en los bordes antes de entrar al core.
- **Errores enterprise con RFC 7807**: el handler global `withErrorHandler` unifica fallos de validación, upstream y errores inesperados.
- **Logging estructurado**: el logger emite JSON con contexto, timestamp y error serializado para facilitar observabilidad y debugging asistido por IA.
- **Cliente animado con `motion/react`**: las animaciones de entrada, transiciones de cards y estados visuales usan `motion/react`, no CSS aislado ni lógica ad hoc.
- **Accesibilidad como requisito funcional**: labels semánticos, `aria-live`, `role="status"` y `role="alert"` están integrados en el flujo normal del producto.

### Evolución arquitectónica relevante

Estas decisiones existieron en iteraciones previas del proyecto y sirven como contexto, pero no describen el estado exacto actual:

- Se exploró una arquitectura más server-first con streaming localizado y Suspense.
- Se evaluó el uso de Server Actions y rutas más orientadas al servidor.
- Se intentó una estrategia más profunda de i18n con `next-intl` y routing dinámico.

Estado actual respecto a eso:

- Hoy no hay Server Actions implementadas en el código.
- Hoy no existe `loading.tsx` ni streaming de ruta activo.
- `next-intl` permanece, pero el repo usa routing plano por compatibilidad y simplicidad operativa.

## AI-First Engineering

El proyecto está pensado para que humanos y agentes de IA puedan intervenir sin alucinar arquitectura ni contratos:

- La estructura de carpetas separa reglas de negocio de framework e integraciones.
- Los contratos importantes están explícitos y centralizados.
- `AI_CONTEXT.md` funciona como manual operativo para agentes.
- El código intenta ser self-documented con nombres semánticos y tipos explícitos.
- Las fachadas en `src/lib/*` y `src/services/*` reducen el costo de refactors incrementales.
- La documentación viva se concentra en este `README` y en `AI_CONTEXT.md`.

## Data Flow

1. La UI usa `useCurrencyConverter` para manejar monto, monedas y estado async.
2. El hook consulta `/api/exchange?base=USD`.
3. El Route Handler valida la query con `ExchangeQuerySchema`.
4. `currencyService` delega al use case `createGetExchangeSnapshot`.
5. El use case llama al puerto `ExchangeRatesProviderPort`.
6. `VatComplyExchangeRatesProvider` obtiene datos de VatComply y valida contratos con Zod.
7. La respuesta vuelve normalizada como `ExchangeResponse` con `base`, `timestamp` y `rates`.
8. El cálculo final de conversión ocurre en el dominio con `convertCurrency`.

## Frontend Notes

### Cliente

- El estado interactivo local (`amount`, `from`, `to`) vive en React state.
- El estado remoto y la caché viven en TanStack Query.
- La persistencia offline usa `persistQueryClient` + `localStorage`.
- Las animaciones usan `motion/react` en:
  - cards
  - headers
  - transiciones de resultado/loading
  - error boundary global

### Servidor

- El endpoint principal es `GET /api/exchange`.
- La capa HTTP usa Route Handlers de Next.js.
- El provider externo actual es VatComply.
- El adaptador transforma respuestas externas a un shape estable para UI y tests.

## Stable Contracts

Respuesta HTTP de `/api/exchange`:

```json
{
  "base": "USD",
  "timestamp": "2025-08-08",
  "rates": [
    {
      "code": "EUR",
      "rate": 0.85,
      "name": "Euro",
      "symbol": "€"
    }
  ]
}
```

Errores HTTP:

- Formato `application/problem+json`
- Basado en RFC 7807
- Extendido con `code` y `severity`

## DX & Tooling

### TypeScript

- Path aliases: `@/* -> src/*`
- `tsc --noEmit` como validación principal de tipos
- Refactor reciente orientado a reducir `any` y hacer más explícitas las fronteras del sistema

### Linting y formato

- ESLint extiende `next/core-web-vitals` en [.eslintrc.json](/Users/henry/currency-converter/.eslintrc.json).
- Scripts disponibles:
  - `npm run lint`
  - `npm run lint:fix`
  - `npm run format`
- Prettier está integrado como formateador del repo.

### Git hooks y quality gates

Husky está configurado para endurecer calidad antes de integrar cambios:

- `pre-commit`
  - ejecuta `scripts/check-secrets.sh`
  - ejecuta `lint-staged`
- `commit-msg`
  - ejecuta `commitlint`
- `pre-push`
  - ejecuta `npm audit --audit-level=critical`
  - ejecuta `npm run build`
  - ejecuta `npx size-limit`

## Scripts

### Desarrollo

- `npm run dev`: entorno local con Next.js.
- `npm run build`: build de producción.
- `npm run start`: arranque de producción.
- `npm run storybook`: catálogo visual local.
- `npm run build-storybook`: build estático de Storybook.

### Calidad

- `npm run lint`: ESLint con reglas de Next Core Web Vitals.
- `npm run lint:fix`: corrige automáticamente issues de lint cuando es posible.
- `npm run format`: formatea el repo con Prettier.
- `npm run type-check`: validación TypeScript.

### Testing

- `npm run test`: modo interactivo base de Vitest.
- `npm run test:unit`: suite unitaria/integración en modo run.
- `npm run test:coverage`: cobertura de Vitest.
- `npm run test:ui`: interfaz visual de Vitest.
- `npm run test:e2e`: suite Playwright.
- `npm run test:e2e:install`: instala navegadores de Playwright.
- `npm run test:e2e:report`: abre el reporte HTML de Playwright.

## Testing Strategy

- **Vitest** para unit e integration tests.
- **Testing Library** para comportamiento de componentes.
- **MSW** y mocks de `fetch` para controlar dependencias externas.
- **Playwright** para journeys end-to-end.
- **Storybook** para visual regression manual y pruebas de estados UI.

Cobertura actual esperada:

- dominio y utilidades
- errores RFC 7807
- servicio desacoplado y adapters
- integración del converter en cliente

## Accessibility & UX

- Inputs y selects etiquetados con `label`.
- Resultado de conversión y estados de carga/error anunciados con `aria-live`.
- El formulario guía al usuario con helper text y restringe montos negativos.
- El error global muestra referencia técnica (`digest`) para soporte.

## Repo Guidance

- Si cambiás un contrato, actualizá tests y `AI_CONTEXT.md`.
- Si agregás un proveedor nuevo, implementá otro adapter; no metas lógica del proveedor en el dominio.
- Si reintroducís Server Actions o streaming, documentalo aquí como decisión vigente y no como intención futura.
- Si una decisión deja de reflejar el código, este `README` debe cambiar en el mismo PR.
