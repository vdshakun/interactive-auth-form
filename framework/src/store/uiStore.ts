import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';

interface UiState {
  theme: Theme;
  snow: boolean;
  toggleTheme: () => void;
  toggleSnow: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: 'light',
      snow: true,

      toggleTheme: () => {
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' }));
      },

      toggleSnow: () => {
        set((state) => ({ snow: !state.snow }));
      },
    }),
    {
      name: 'ui:framework',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
