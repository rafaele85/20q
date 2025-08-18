import { translations } from '@20q/types';

// Normalize LLM answer from any language to English using shared translations
export const normalizeAnswerToEnglish = (answer: string, sourceLanguage: string): string => {
  const answerLower = answer.toLowerCase().trim();
  
  // If already in English, return as-is
  if (sourceLanguage === 'en') {
    return answerLower;
  }
  
  // Get translations for the source language
  const sourceTranslations = translations[sourceLanguage as keyof typeof translations];
  
  if (!sourceTranslations?.answers) {
    // Fallback if language not supported
    return answerLower;
  }
  
  // Create reverse lookup map from translated values back to English keys
  const reverseMap = Object.fromEntries(
    Object.entries(sourceTranslations.answers).map(([key, value]) => [value.toLowerCase(), key]),
  );
  
  return reverseMap[answerLower] || answerLower;
};
