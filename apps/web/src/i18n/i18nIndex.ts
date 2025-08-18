import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import {
 DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES, translations, 
} from '@20q/types';

// Build resources object dynamically from supported languages using shared translations
const resources = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((lang) => [lang, { translation: translations[lang] }]),
);

void i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: DEFAULT_LANGUAGE,
    fallbackLng: DEFAULT_LANGUAGE,
    supportedLngs: [...SUPPORTED_LANGUAGES],
    
    interpolation: { escapeValue: false }, // React already escapes values
    
    // Enable debug mode in development
    debug: false,
  });

export default i18n;
