import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { ApiError, signInRequest } from '../api/auth';

export interface SessionUser {
  login: string;
  displayName: string;
  loginAt: string;
}

type Status = 'idle' | 'pending';

interface AuthState {
  user: SessionUser | null;
  lastLogin: string | null;
  remember: boolean;
  status: Status;
  error: string | null;
  signIn: (login: string, password: string) => Promise<boolean>;
  signOut: () => void;
  setRemember: (remember: boolean) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      lastLogin: null,
      remember: false,
      status: 'idle',
      error: null,

      async signIn(login, password) {
        set({ status: 'pending', error: null });

        try {
          const result = await signInRequest({ login, password });

          set({
            status: 'idle',
            user: {
              login: result.login,
              displayName: result.displayName,
              loginAt: new Date().toISOString(),
            },
            lastLogin: login,
            error: null,
          });

          return true;
        } catch (error) {
          const message =
            error instanceof ApiError ? error.message : 'Сервер недоступен, попробуйте позже';

          set({ status: 'idle', error: message });
          return false;
        }
      },

      signOut() {
        set({ user: null, status: 'idle', error: null });
      },

      setRemember(remember) {
        set({ remember });
      },

      clearError() {
        set({ error: null });
      },
    }),
    {
      name: 'auth:framework',
      storage: createJSONStorage(() => localStorage),
      // Пароль не сохраняется никогда. Сессия переживает перезагрузку
      // только если отмечено «запомнить», иначе остаётся лишь логин.
      partialize: (state) =>
        state.remember
          ? { lastLogin: state.lastLogin, remember: state.remember, user: state.user }
          : { lastLogin: state.lastLogin, remember: state.remember },
    },
  ),
);
