import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ar from '../locales/ar.json';
import en from '../locales/en.json';

const savedLang = (typeof window !== 'undefined' && localStorage.getItem('sonson_lang')) || 'en';

export const applyDocumentDirection = (lng: string) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lng;
    document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  }
};

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ar: { translation: ar },
  },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

applyDocumentDirection(savedLang);

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('sonson_lang', lng);
  applyDocumentDirection(lng);
});

export default i18n;
