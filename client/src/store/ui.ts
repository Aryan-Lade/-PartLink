import { create } from 'zustand';
import { setAppLanguage } from '../i18n';

interface UiState {
  theme: 'light' | 'dark';
  lang: 'en' | 'hi';
  activeSellerId: string;
  activeRequestId: string | null;
  demoRunning: boolean;
  demoScenario: 'STANDARD' | 'TWIST_S1';
  afterHoursMode: boolean;
  sidebarCollapsed: boolean;
  toggleTheme: () => void;
  setLang: (lang: 'en' | 'hi') => void;
  setActiveSellerId: (id: string) => void;
  setActiveRequestId: (id: string | null) => void;
  setDemoRunning: (running: boolean) => void;
  setDemoScenario: (scenario: 'STANDARD' | 'TWIST_S1') => void;
  toggleAfterHoursMode: () => void;
  setAfterHoursMode: (val: boolean) => void;
  toggleSidebar: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  theme: 'light',
  lang: (typeof window !== 'undefined' && (localStorage.getItem('partlink.lang') as 'en' | 'hi')) || 'en',
  activeSellerId: 'seller-butibori-factory',
  activeRequestId: null,
  demoRunning: false,
  demoScenario: 'STANDARD',
  afterHoursMode:
    typeof window !== 'undefined' && localStorage.getItem('partlink.afterHours') === 'true',
  sidebarCollapsed:
    typeof window !== 'undefined' && localStorage.getItem('partlink.sidebarCollapsed') === 'true',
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
  setDemoScenario: (demoScenario) => set({ demoScenario }),
  toggleAfterHoursMode: () =>
    set((s) => {
      const next = !s.afterHoursMode;
      if (typeof window !== 'undefined') {
        localStorage.setItem('partlink.afterHours', String(next));
      }
      return { afterHoursMode: next };
    }),
  setAfterHoursMode: (afterHoursMode) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('partlink.afterHours', String(afterHoursMode));
    }
    set({ afterHoursMode });
  },
  toggleSidebar: () =>
    set((s) => {
      const next = !s.sidebarCollapsed;
      if (typeof window !== 'undefined') {
        localStorage.setItem('partlink.sidebarCollapsed', String(next));
      }
      return { sidebarCollapsed: next };
    }),
}));
