import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@20q/types';

import enTranslations from './locales/en.json';
import ruTranslations from './locales/ru.json';

// Map languages to their translation files
const translationMap = {
  en: enTranslations,
  ru: ruTranslations,
} as const;

// Build resources object dynamically from supported languages
const resources = Object.fromEntries(
  SUPPORTED_LANGUAGES.map(lang => [
    lang,
    { translation: translationMap[lang] }
  ])
);

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    
    // Enable debug mode in development
    debug: process.env['NODE_ENV'] === 'development',
  });

export default i18n;