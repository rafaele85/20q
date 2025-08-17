import { useState } from 'react';
import type { SupportedLanguage } from '@20q/types';
import { LANGUAGE_CONFIGS } from '@20q/types';
import { useTranslation } from '../i18n/useTranslation';

type LanguageSelectorProps = {
  selectedLanguage: SupportedLanguage;
  onLanguageChange: (language: SupportedLanguage) => void;
  disabled?: boolean;
};

export const LanguageSelector = ({
 selectedLanguage, onLanguageChange, disabled, 
}: LanguageSelectorProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption = LANGUAGE_CONFIGS.find((option) => option.code === selectedLanguage);

  const handleSelect = (language: SupportedLanguage) => {
    onLanguageChange(language);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <label className="block text-white/80 text-sm font-medium mb-2">
        {t('settings.gameLanguage')}
      </label>
      
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="w-full bg-white/5 border border-white/20 rounded-lg px-4 py-3 text-left flex items-center justify-between hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="flex items-center gap-2">
          <span className="text-lg">{selectedOption?.flag}</span>
          <span className="text-white">{selectedOption?.name}</span>
        </div>
        <svg
          className={`w-4 h-4 text-white/60 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && !disabled && (
        <div className="absolute top-full mt-1 w-full bg-gray-800 border border-white/20 rounded-lg shadow-lg z-10">
          {LANGUAGE_CONFIGS.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => handleSelect(option.code)}
              className="w-full px-4 py-3 text-left flex items-center gap-2 hover:bg-white/10 transition-colors first:rounded-t-lg last:rounded-b-lg"
            >
              <span className="text-lg">{option.flag}</span>
              <span className="text-white">{option.name}</span>
              {option.code === selectedLanguage && (
                <svg
                  className="w-4 h-4 text-green-400 ml-auto"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
