import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { strings } from './i18n/strings';

const STORAGE_KEY = 'portfolio-lang';
const LanguageContext = createContext(null);

function initialLang() {
  if (typeof window === 'undefined') return 'en';
  const saved = window.localStorage.getItem(STORAGE_KEY);
  return saved === 'ar' || saved === 'en' ? saved : 'en';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const t = useCallback(
    (key) => strings[lang]?.[key] ?? strings.en[key] ?? key,
    [lang]
  );

  const toggleLang = useCallback(() => setLang((l) => (l === 'ar' ? 'en' : 'ar')), []);

  const value = useMemo(
    () => ({ lang, isAr: lang === 'ar', setLang, toggleLang, t }),
    [lang, t, toggleLang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
}

/** Pick the Arabic value when the language is Arabic and a translation exists. */
export function pick(lang, en, ar) {
  return lang === 'ar' && ar != null && ar !== '' ? ar : en;
}
