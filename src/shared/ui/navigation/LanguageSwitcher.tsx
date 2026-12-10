import React from 'react';
import { useLocation } from 'react-router-dom';

import { useI18n } from '../../../app/providers/I18nProvider';
import { useTranslation } from 'react-i18next';
import { localizedPath, type Language } from '../../i18n/locale';

type LanguageSwitcherProps = {
  variant?: 'default' | 'dashboard' | 'public' | 'auth';
};

/**
 * Public switcher: real links to the same page in the other language (crawlable, hreflang), so the
 * switch also works without JavaScript; with JavaScript it switches in place.
 */
function PublicLanguageLinks({ variant }: { variant: 'public' | 'auth' }) {
  const { language, setLanguage } = useI18n();
  const { t } = useTranslation();
  const { pathname, search, hash } = useLocation();

  const link = (lang: Language) => {
    const active = language === lang;
    return (
      <a
        href={localizedPath(pathname, lang) + search + hash}
        hrefLang={lang}
        lang={lang}
        className={`andela-nav__lang-btn${active ? ' andela-nav__lang-btn--active' : ''}`}
        aria-label={t(lang === 'en' ? 'nav.lang.enAria' : 'nav.lang.frAria')}
        aria-current={active ? 'true' : undefined}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          if (!active) setLanguage(lang);
        }}
      >
        {t(lang === 'en' ? 'nav.lang.en' : 'nav.lang.fr')}
      </a>
    );
  };

  return (
    <div className={`andela-nav__lang${variant === 'auth' ? ' andela-nav__lang--auth' : ''}`} role="group" aria-label={t('nav.langGroupAria')}>
      {link('fr')}
      {link('en')}
    </div>
  );
}

export function LanguageSwitcher({ variant = 'default' }: LanguageSwitcherProps) {
  const { language, setLanguage } = useI18n();
  const { t } = useTranslation();

  if (variant === 'dashboard') {
    return (
      <div className="admin-lang-switch" role="group" aria-label={t('nav.langGroupAria')}>
        <button
          type="button"
          className={`admin-lang-switch__btn${language === 'en' ? ' admin-lang-switch__btn--active' : ''}`}
          onClick={() => setLanguage('en')}
          aria-label={t('nav.lang.enAria')}
          aria-pressed={language === 'en'}
        >
          {t('nav.lang.en')}
        </button>
        <button
          type="button"
          className={`admin-lang-switch__btn${language === 'fr' ? ' admin-lang-switch__btn--active' : ''}`}
          onClick={() => setLanguage('fr')}
          aria-label={t('nav.lang.frAria')}
          aria-pressed={language === 'fr'}
        >
          {t('nav.lang.fr')}
        </button>
      </div>
    );
  }

  if (variant === 'public' || variant === 'auth') {
    return <PublicLanguageLinks variant={variant} />;
  }

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
          language === 'en' ? 'bg-surface text-text' : 'text-muted hover:text-text'
        }`}
        onClick={() => setLanguage('en')}
        aria-label={t('nav.lang.enAria')}
        aria-pressed={language === 'en'}
      >
        {t('nav.lang.en')}
      </button>
      <button
        type="button"
        className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
          language === 'fr' ? 'bg-surface text-text' : 'text-muted hover:text-text'
        }`}
        onClick={() => setLanguage('fr')}
        aria-label={t('nav.lang.frAria')}
        aria-pressed={language === 'fr'}
      >
        {t('nav.lang.fr')}
      </button>
    </div>
  );
}
