import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import i18next, { type i18n as I18nInstance } from 'i18next';
import { initReactI18next, I18nextProvider } from 'react-i18next';

import en from '../../locales/en.json';
import fr from '../../locales/fr.json';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  languageFromPath,
  switchLanguageUrl,
  type Language
} from '../../shared/i18n/locale';

export type { Language } from '../../shared/i18n/locale';

const resources = {
  en: { translation: en },
  fr: { translation: fr }
};

/** One i18next instance per app root (a fresh one per page on the server, so renders never share state). */
export function createI18n(language: Language): I18nInstance {
  const instance = i18next.createInstance();
  instance.use(initReactI18next).init({
    resources,
    lng: language,
    fallbackLng: DEFAULT_LANGUAGE,
    interpolation: { escapeValue: false },
    initImmediate: false
  });
  return instance;
}

type I18nContextValue = {
  language: Language;
  /** Switch language: moves to the same page under the other language's URL (/services ⇄ /en/services). */
  setLanguage: (l: Language) => void;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function currentPathLanguage(): Language {
  return typeof window === 'undefined' ? DEFAULT_LANGUAGE : languageFromPath(window.location.pathname);
}

/**
 * The language is read from the URL (French at the root, English under /en), so a page has the same
 * content on the server (pre-rendering) and in the browser. `initialLanguage` is given on the server.
 */
export function I18nProvider({ children, initialLanguage }: { children: React.ReactNode; initialLanguage?: Language }) {
  const [language, setLanguageState] = useState<Language>(() => initialLanguage ?? currentPathLanguage());
  const [i18n] = useState(() => createI18n(language));

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      /* storage unavailable (private mode): the URL still carries the language */
    }
  }, [language]);

  // Resources are bundled, so changeLanguage is synchronous: the next render reads the new language.
  const applyLanguage = useCallback(
    (next: Language) => {
      if (i18n.language !== next) i18n.changeLanguage(next);
      setLanguageState(next);
    },
    [i18n]
  );

  // Back / forward across a language switch: follow the URL.
  useEffect(() => {
    const onPopState = () => applyLanguage(languageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [applyLanguage]);

  const setLanguage = useCallback(
    (next: Language) => {
      if (typeof window === 'undefined') return;
      if (languageFromPath(window.location.pathname) !== next) {
        window.history.pushState(window.history.state, '', switchLanguageUrl(window.location, next));
      }
      applyLanguage(next);
    },
    [applyLanguage]
  );

  const value = useMemo<I18nContextValue>(() => ({ language, setLanguage }), [language, setLanguage]);

  return (
    <I18nextProvider i18n={i18n}>
      <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
    </I18nextProvider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
