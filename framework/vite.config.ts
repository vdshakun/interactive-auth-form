import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Один файл на сборку и на тесты. Отдельный vitest.config.ts не нужен —
// и не может «потеряться»: этот конфиг читает и дев-сервер, и Vitest.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', emptyOutDir: true },
  server: { host: '127.0.0.1', port: 5174, open: true },
  test: {
    // компонентам нужен DOM: jsdom реализует его по спецификации
    environment: 'jsdom',
    // порядок важен: setup-env чинит хранилище ДО того,
    // как setup.ts импортирует стор, а стор обратится к localStorage
    setupFiles: ['./src/test/setup-env.ts', './src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    clearMocks: true,
  },
});
