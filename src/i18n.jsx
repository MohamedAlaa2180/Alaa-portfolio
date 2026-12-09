import { createContext, useCallback, useContext, useEffect, useMemo } from 'react';
import { strings } from './i18n/strings';

// The site is English only. UI text lives in i18n/strings.js so it stays in one place.
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  useEffect(() => {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    window.localStorage.removeItem('portfolio-lang');
  }, []);

  const t = useCallback((key) => strings.en[key] ?? key, []);
  const value = useMemo(() => ({ t }), [t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}
