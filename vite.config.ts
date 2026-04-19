import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  // Overriding tsconfig "jsx: preserve" for Vitest execution
  esbuild: {
    jsx: 'react-jsx',
    tsconfigRaw: {
      compilerOptions: {
        jsx: 'react-jsx',
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // Strictly search ONLY within src/ to avoid Playwright tests in root tests/
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    // Explicitly exclude common directories and the root tests folder
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/tests/**',
      '**/.next/**',
      '**/coverage/**',
    ],
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
});
