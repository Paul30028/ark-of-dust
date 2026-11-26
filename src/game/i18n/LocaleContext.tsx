'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { DICTIONARY, Locale } from './translations';

interface LocaleContextValue {
  locale: Locale;
  toggleLocale: () => void;
  t: typeof DICTIONARY['zh'];
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>('zh');

  useEffect(() => {
    const saved = localStorage.getItem('ark-locale') as Locale | null;
    if (saved === 'zh' || saved === 'en') setLocale(saved);
  }, []);

  const toggleLocale = () => {
    const next: Locale = locale === 'zh' ? 'en' : 'zh';
    setLocale(next);
    localStorage.setItem('ark-locale', next);
  };

  return (
    <LocaleContext.Provider value={{ locale, toggleLocale, t: DICTIONARY[locale] }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useGlobalLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return { locale: 'zh' as Locale, toggleLocale: () => {}, t: DICTIONARY.zh };
  }
  return ctx;
}
