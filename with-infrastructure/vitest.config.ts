import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // модуль читает localStorage и sessionStorage — нужен браузерный API
    environment: 'jsdom',

    // где искать тесты
    include: ['src/**/*.test.ts'],

    // каждый тест начинается с чистого хранилища
    restoreMocks: true,
    clearMocks: true,
  },
});
