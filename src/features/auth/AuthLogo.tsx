import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { BRAND_LOGO } from '../../shared/brand/logo';
import { LanguageSwitcher } from '../../shared/ui/navigation/LanguageSwitcher';

export function AuthLogo() {
  const { t } = useTranslation();

  return (
    <div className="auth-logo-row">
      <Link to="/" className="auth-logo-only" aria-label={t('footer.brand.homeAria')}>
        <img
          src={BRAND_LOGO.src}
          alt={BRAND_LOGO.alt}
          className="auth-logo-only__img"
          width={BRAND_LOGO.width}
          height={BRAND_LOGO.height}
          decoding="async"
        />
      </Link>
      <LanguageSwitcher variant="auth" />
    </div>
  );
}

