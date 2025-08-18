import { z } from 'zod';

// Supported languages configuration
export const SUPPORTED_LANGUAGES = ['en', 'ru'] as const;

// TypeScript type for supported languages
export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

// Zod schema for language validation
export const SupportedLanguageSchema = z.enum(SUPPORTED_LANGUAGES);

// Language display configuration
type LanguageConfig = {
  code: SupportedLanguage;
  name: string;
  flag: string;
};

export const LANGUAGE_CONFIGS: LanguageConfig[] = [
  {
 code: 'en',
name: 'English',
flag: '🇺🇸', 
},
{
 code: 'ru',
name: 'Русский',
flag: '🇷🇺', 
},
];

// Default language
export const DEFAULT_LANGUAGE: SupportedLanguage = 'en';
