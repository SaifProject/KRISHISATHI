import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Lang } from '../lib/i18n';

interface LangContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (bn: string, en: string) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const saved = window.localStorage.getItem('krishisathi_lang');
      if (saved === 'en' || saved === 'bn') return saved;
    } catch {
      // Ignore storage access errors
    }
    return 'bn';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem('krishisathi_lang', lang);
    } catch {
      // Ignore
    }
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'bn' ? 'en' : 'bn'));
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);

  return (
    <LangContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LangProvider');
  return ctx;
}
