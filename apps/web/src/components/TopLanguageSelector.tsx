import { useState } from 'react';
import type { SupportedLanguage } from '@20q/types';
import { LANGUAGE_CONFIGS } from '@20q/types';
import { useLanguageChanger } from '../lib/languageRouting';

export const TopLanguageSelector = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { changeLanguage, currentLanguage } = useLanguageChanger();

  const selectedOption = LANGUAGE_CONFIGS.find((option) => option.code === currentLanguage);

  const handleSelect = (language: SupportedLanguage) => {
    changeLanguage(language);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg px-3 py-2 text-white shadow-md hover:shadow-lg hover:shadow-white/20 transform hover:scale-105 hover:-translate-y-0.5 transition-all duration-300"
      >
        <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
        <span className="text-sm font-medium">{selectedOption?.code.toUpperCase()}</span>
        <svg
          className={`w-3 h-3 text-white/60 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-1 bg-gray-800 border border-white/20 rounded-lg shadow-lg z-50 min-w-[120px]">
          {LANGUAGE_CONFIGS.map((option) => (
            <button
              key={option.code}
              type="button"
              onClick={() => handleSelect(option.code)}
              className="w-full px-3 py-2 text-left flex items-center gap-2 hover:bg-white/10 hover:shadow-md hover:shadow-white/10 transition-all duration-200 first:rounded-t-lg last:rounded-b-lg"
            >
              <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <line x1="2" y1="12" x2="22" y2="12"/>
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
              </svg>
              <span className="text-white text-sm">{option.name}</span>
              {option.code === currentLanguage && (
                <svg
                  className="w-3 h-3 text-green-400 ml-auto"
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
