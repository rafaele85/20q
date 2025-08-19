import { useTranslation as useI18nTranslation } from 'react-i18next';
import { useCurrentLanguage } from '../lib/languageRouting';
import { useEffect } from 'react';
import i18n from './i18nIndex.js';

export const useTranslation = () => {
  const currentLanguage = useCurrentLanguage();
  const { t } = useI18nTranslation();

  // Sync i18n language with URL language
  useEffect(() => {
    if (i18n.language !== currentLanguage) {
      void i18n.changeLanguage(currentLanguage);
    }
  }, [currentLanguage]);

  return { t };
};
