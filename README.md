# 💱 Professional Currency Converter (Enterprise Edition)

Este repositorio ha sido refactorizado y extendido bajo el rol de **Staff Full-Stack Engineer**, siguiendo principios de resiliencia extrema, observabilidad y una experiencia de desarrollo (DX) de élite.

---

## 🏗 Arquitectura "Spec-Driven"

La aplicación se basa en un modelo de 4 capas que garantiza la integridad de los datos financieros y la escalabilidad del sistema:

1.  **Capa de Contratos (`src/lib/validations/`)**: Source of Truth utilizando **Zod**. Todas las entradas y salidas están validadas matemáticamente.
2.  **Capa de Orquestación (BFF) (`src/app/api/exchange/`)**: Route Handler que actúa como mediador inteligente, transformando respuestas de APIs externas en modelos optimizados para la UI.
3.  **Capa de Servicios de Servidor (`src/services/`)**: Lógica pura de servidor para fetching distribuido y orquestación resiliente.
4.  **Capa de Estado y UI (`src/hooks/` & `src/components/`)**: Gestión de estado asíncrono con **TanStack Query** y componentes modulares animados con **Motion**.

---

## 🛠 Guía de Comandos (DX)

### Ciclo de Desarrollo
| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el entorno de desarrollo con Next.js sincronizado. |
| `npm run lint` | Ejecuta el análisis estático de código (ESLint). |
| `npm run lint:fix` | Corrige automáticamente problemas de linting y estilo. |
| `npm run format` | Aplica reglas estéticas rigurosas con **Prettier**. |
| `npm run type-check` | Valida la integridad de tipos en todo el proyecto. |

### Documentación Visual
| Comando | Descripción |
| :--- | :--- |
| `npm run storybook` | Levanta el entorno de diseño atómico (Port: 6006). |
| `npm run build-storybook` | Genera una versión estática de la biblioteca de componentes. |

---

## 🧪 Ecosistema de Calidad (Blindaje Total)

### 1. Pruebas Unitarias e Integración (Vitest)
Utilizamos **MSW** para mocking de red y **Vitest** para ejecución ultrarrápida.
```bash
# Ejecutar tests
npm run test:unit

# Reporte de Cobertura (Objetivo: >99.8%)
npm run test:coverage

# Interfaz Visual de Vitest
npm run test:ui
```

### 2. Pruebas End-to-End (Playwright)
Validación de flujos reales de usuario en navegadores Chrome/Firefox/Safari.
```bash
# Preparar entorno (solo una vez)
npm run test:e2e:install

# Ejecutar tests E2E
npm run test:e2e

# GENERAR Y VER REPORTE E2E (Falla técnica detectada en CI)
npm run test:e2e:report
```

---

## 🛡 Seguridad y Resiliencia (Enterprise Guardrails)

### Automatización con Husky
El sistema utiliza Git Hooks para asegurar que ninguna línea de código rompa la producción:
- **Pre-commit**: Ejecuta `scripts/check-secrets.sh` (Secret Shield) y `lint-staged` (Formateo + Tests relacionados).
- **Pre-push**: Valida `build` y `type-check` para garantizar un despliegue exitoso.

### Resiliencia de Datos
- **RFC 7807**: Errores estandarizados en la comunicación BFF-Frontend.
- **Query Persistence**: Los resultados de conversión se persisten en **LocalStorage** automáticamente. Si el usuario pierde la conexión, la app sigue siendo funcional con los últimos datos conocidos.
- **Offline Support**: Integración con `@tanstack/query-sync-storage-persister`.

---

## 💡 Oportunidades de Mejora Identificadas
- **Brotli/Gzip**: Configuración avanzada de compresión en el servidor.
- **Streaming UI**: Implementar `loading.tsx` a nivel de ruta para esqueletos de carga nativos.
- **I18n Integrado**: Soporte multilingüe en la capa de servicios (preparado para `next-intl`).
