# App Cambio | Bohemia Web

### Calculadora de Monedas Resiliente (BFF + Next.js)

Este proyecto es una aplicación profesional de conversión de monedas diseñada con una arquitectura de **Backend For Frontend (BFF)** integrada en Next.js (App Router). Enfocada en la resiliencia, el rendimiento y una experiencia de usuario de alta fidelidad.

---

## 🚀 Inicio Rápido (Entorno Local)

### Prerrequisitos
* **Node.js**: Versión 18.x o superior (LTS recomendada).
* **NPM**: Incluido con Node.js.

### Instalación
1. **Clonar/Descargar** el proyecto en tu máquina local.
2. **Instalar dependencias**:
   ```bash
   npm install
   ```
3. **Configurar variables de entorno**:
   Copia el archivo de ejemplo y ajusta si es necesario (para desarrollo local, los valores por defecto funcionan):
   ```bash
   cp .env.example .env.local
   ```
4. **Ejecutar el servidor de desarrollo**:
   ```bash
   npm run dev
   ```
   La aplicación estará disponible en [http://localhost:3000](http://localhost:3000).

---

## 🏗️ Arquitectura del Proyecto

La aplicación utiliza un patrón **Feature-Based** con una capa de **BFF** para desacoplar el frontend de la complejidad de la API externa:

*   **Frontend (Cliente)**:
    *   **TanStack Query**: Maneja el estado asíncrono y el caché en el navegador.
    *   **Tailwind CSS**: Estilos compilados localmente para un diseño "Bento Box" y modo claro profesional.
    *   **Motion**: Animaciones suaves para transiciones de estado.
*   **BFF (Servidor)**:
    *   **Route Handlers**: Ubicados en `src/app/api/`, actúan como proxy y transformador de datos.
    *   **Zod Validation**: Validación estricta de esquemas para prevenir errores de tipo en tiempo de ejecución.
    *   **Fallback Mechanism**: Si la API de VatComply falla, el BFF intenta servir datos de un caché persistente en disco (`.cache/`) o valores por defecto.

---

## 🧪 Guía de Desarrollo y Calidad

### Pruebas Unitarias
Utilizamos **Vitest** para garantizar la integridad de la lógica de negocio:
```bash
# Ejecutar una vez
npm run test

# Modo observación
npm run test:watch
```
Los tests se encuentran en archivos `.test.ts` (ej: `src/utils/currencyUtils.test.ts`).

### Linting
Para mantener la consistencia del código:
```bash
npm run lint
```

---

## 🛠️ Troubleshooting (Resolución de Problemas)

*   **Puerto 3000 ocupado**: 
    Asegúrate de que no haya otros procesos ejecutándose en el puerto 3000. Puedes cerrarlos o cambiar el puerto en el script de `package.json` (aunque se recomienda mantener el 3000 para este ecosistema).
*   **API de VatComply no responde**: 
    El sistema entrará automáticamente en modo "Caché Persistente". Verás un indicador en la parte inferior de la tarjeta de conversión ("Estado: Caché Persistente"). Puedes verificar los logs en la terminal para confirmar los intentos de reintento del BFF.
*   **Errores de Tipado**: 
    Si realizas cambios en la estructura de la API, asegúrate de actualizar los esquemas de **Zod** en `src/types.ts` y las rutas del API correspondientes.

---

## 🛡️ Pensamiento Arquitectónico Resiliente
Aunque la API de VatComply es de libre acceso, el BFF está diseñado para inyectar una `VAT_COMPLY_API_KEY` desde el entorno de forma sencilla. Simplemente añade la clave a tu archivo `.env.local` y el servidor la utilizará automáticamente en las cabeceras de petición (preparado en `src/app/api/`).
