import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';

const savedLang =
  typeof window !== 'undefined' ? localStorage.getItem('partlink.lang') || 'en' : 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    hi: { translation: hi },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = savedLang;
  document.documentElement.classList.toggle('lang-hi', savedLang === 'hi');
}

export function setAppLanguage(lng: 'en' | 'hi') {
  i18n.changeLanguage(lng);
  if (typeof window !== 'undefined') {
    localStorage.setItem('partlink.lang', lng);
  }
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
    document.documentElement.classList.toggle('lang-hi', lng === 'hi');
  }
}

export default i18n;
