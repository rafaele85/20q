import {
 useParams, useNavigate, useLocation, 
} from 'react-router-dom';
import type { SupportedLanguage } from '@20q/types';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '@20q/types';

// Get current language from URL
export const useCurrentLanguage = (): SupportedLanguage => {
  const params = useParams<{ lang?: string }>();
  
  return params.lang && SUPPORTED_LANGUAGES.includes(params.lang as SupportedLanguage)
    ? (params.lang as SupportedLanguage)
    : DEFAULT_LANGUAGE;
};

// Navigate to a path with language prefix
export const useLanguageNavigation = () => {
  const navigate = useNavigate();
  const currentLanguage = useCurrentLanguage();

  const navigateWithLanguage = (path: string, options?: { replace?: boolean; state?: unknown }) => {
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;
    const fullPath = `/${currentLanguage}/${cleanPath}`;

    navigate(fullPath, options);
  };

  return {
 navigateWithLanguage,
currentLanguage, 
};
};

// Change language while preserving the current path
export const useLanguageChanger = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentLanguage = useCurrentLanguage();

  const changeLanguage = (newLanguage: SupportedLanguage) => {
    const pathParts = location.pathname.split('/');
    
    // Replace or add language in URL
    if (pathParts[1] && SUPPORTED_LANGUAGES.includes(pathParts[1] as SupportedLanguage)) {
      pathParts[1] = newLanguage;
    } else {
      pathParts.splice(1, 0, newLanguage);
    }
    
    const newPath = pathParts.join('/');

    navigate(newPath + location.search, { replace: true });
  };

  return {
 changeLanguage,
currentLanguage, 
};
};

// Create a language-prefixed URL
export const createLanguageUrl = (language: SupportedLanguage, path: string): string => {
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;

  return `/${language}/${cleanPath}`;
};
