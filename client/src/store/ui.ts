import { create } from 'zustand';
import { setAppLanguage } from '../i18n';

interface UiState {
  theme: 'light' | 'dark';
  lang: 'en' | 'hi';
  activeSellerId: string;
  activeRequestId: string | null;
  demoRunning: boolean;
  toggleTheme: () => void;
  setLang: (lang: 'en' | 'hi') => void;
  setActiveSellerId: (id: string) => void;
  setActiveRequestId: (id: string | null) => void;
  setDemoRunning: (running: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: 'light',
  lang: (typeof window !== 'undefined' && (localStorage.getItem('partlink.lang') as 'en' | 'hi')) || 'en',
  activeSellerId: 'seller-butibori-factory',
  activeRequestId: null,
  demoRunning: false,
  toggleTheme: () =>
    set((s) => {
      const next = s.theme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      return { theme: next };
    }),
  setLang: (lang) => {
    setAppLanguage(lang);
    set({ lang });
  },
  setActiveSellerId: (activeSellerId) => set({ activeSellerId }),
  setActiveRequestId: (activeRequestId) => set({ activeRequestId }),
  setDemoRunning: (demoRunning) => set({ demoRunning }),
}));
