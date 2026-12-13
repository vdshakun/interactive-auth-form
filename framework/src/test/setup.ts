import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';

// setup-env.ts уже привязал хранилище; если его убрать — упадём внятно,
// а не с «Cannot read properties of undefined»
if (typeof localStorage?.getItem !== 'function') {
  throw new Error('localStorage недоступен: проверьте src/test/setup-env.ts в setupFiles.');
}

// Testing Library не чистит DOM сам, если globals выключены
afterEach(() => {
  cleanup();
});

// Состояние стора и хранилища не должно перетекать между тестами
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();

  useAuthStore.setState({
    user: null,
    lastLogin: null,
    remember: false,
    status: 'idle',
    error: null,
  });

  useUiStore.setState({ theme: 'light', snow: true });
});
