# Professional Currency Converter (BFF + Next.js)

A high-performance currency conversion application designed with **Clean Architecture** and **AI-First Resilience**. This project implements a **Backend-for-Frontend (BFF)** pattern using Next.js App Router to orchestration data from the VatComply API.

## 🚀 Quick Start (Local Environment)

### Prerequisites
- **Node.js**: Version 20.x or higher (LTS recommended)
- **Package Manager**: npm (v10.x+) or yarn

### Installation
1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd currency-converter
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run locally**:
   ```bash
   npm run dev
   ```

## 🛠️ Development Guide

### Running locally
To start the full ecosystem (Frontend + BFF):
```bash
npm run dev
```
The application will be available at [http://localhost:3000](http://localhost:3000).

### Running Tests
We use **Vitest** for fast, local unit testing:
```bash
npm run test
```

### Building for Production
```bash
npm run build
npm run start
```

## 🏗️ Project Architecture

This project follows a **Feature-Based** and **Layered Architecture**:

- **BFF (Backend-for-Frontend)**: Located in `src/app/api/`. These routes handle data fetching from upstream APIs, validation with **Zod**, and transformation for frontend consumption.
- **Frontend Layer**: Built with **Next.js App Router** and **Tailwind CSS**. 
- **Data Fetching Layer**: Powered by **TanStack Query** (React Query) with optimized `staleTime` and caching strategies to minimize network overhead.
- **Service Layer**: Pure logic for API communication, decoupled from UI components.
- **Utility Layer**: Pure functional logic (calculations, formatting) with 100% test coverage.

## 🕵️ Troubleshooting

### Port 3000 is occupied
If you receive an `EADDRINUSE` error, you can change the port in `package.json` scripts or run:
```bash
npm run dev -- -p 3001
```

### API Failures
The BFF is designed with resilience in mind. If the upstream VatComply API is down, check the server logs in your terminal. The BFF uses Next.js `revalidate` for stale-while-revalidate caching, meaning it may serve slightly older data if the upstream is unreachable.

## 🛡️ Resilience & Scaling
- **Validation**: Every API response is strictly validated using **Zod** schemas.
- **Caching**: Multi-layer caching (Browser -> BFF -> Upstream).
- **Clean Code**: SOLID principles followed throughout the codebase for ease of maintainability and testing.
