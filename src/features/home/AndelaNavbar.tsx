import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';

import { useAuth } from '../../app/providers/AuthProvider';
import { getRoleHomePath } from '../../shared/constants/roles';
import { LanguageSwitcher } from '../../shared/ui/navigation/LanguageSwitcher';
import { BRAND_LOGO } from '../../shared/brand/logo';
import { SERVICE_ITEMS } from './landing/serviceItems';
import { QUOTE_PATH } from '../../shared/constants/routes';
import './site-nav.css';

type AndelaNavbarProps = {
  variant?: 'default' | 'contact';
};

type NavLinkDef = { to: string; labelKey: string; fallback: string; match: (p: string) => boolean };

const NAV_LINKS: NavLinkDef[] = [
  { to: '/developers', labelKey: 'nav.developers', fallback: 'Développeurs', match: (p) => p.startsWith('/developers') },
  { to: '/portfolio', labelKey: 'nav.portfolio', fallback: 'Portfolio', match: (p) => p.startsWith('/portfolio') },
  { to: '/pricing', labelKey: 'landing.offers.eyebrow', fallback: 'Offres', match: (p) => p === '/pricing' },
  { to: '/blog', labelKey: 'nav.blog', fallback: 'Blog', match: (p) => p.startsWith('/blog') },
  { to: '/contact', labelKey: 'nav.contact', fallback: 'Contact', match: (p) => p === '/contact' }
];

export function AndelaNavbar({ variant = 'default' }: AndelaNavbarProps) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { status, user } = useAuth();
  const logoTo = status === 'authenticated' && user ? getRoleHomePath(user.role) : '/';
  const isContactNav = variant === 'contact';

  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const servicesRef = useRef<HTMLDivElement>(null);

  const isServicesActive = pathname.startsWith('/services');

  // Elevated style once the page is scrolled (passive listener, rAF-throttled).
  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        frame = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Close menus on navigation.
  useEffect(() => {
    setMobileOpen(false);
    setServicesOpen(false);
  }, [pathname]);

  // Lock page scroll while the mobile menu is open; Escape closes any menu.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setServicesOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const openServices = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setServicesOpen(true);
  };
  const scheduleCloseServices = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setServicesOpen(false), 140);
  };
  const onServicesBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!servicesRef.current?.contains(e.relatedTarget as Node)) setServicesOpen(false);
  };

  const navClass = [
    'andela-nav',
    isContactNav ? 'andela-nav--contact' : '',
    scrolled ? 'andela-nav--scrolled' : '',
    mobileOpen ? 'andela-nav--menu-open' : ''
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <a href="#main-content" className="dt-skip-link">
        {t('landing.skip')}
      </a>
      <header className={navClass}>
        <nav className="andela-nav__bar" aria-label={t('nav.primaryAria')}>
          <Link to={logoTo} className="andela-nav__logo" aria-label={t('footer.brand.homeAria')}>
            <picture>
              {/* Below 1024px the logo drops its "SOFTWARE ENGINEERING" line, too small to read there.
                  The contact variant sits on a dark hero: it takes the white logo, which has no compact cut. */}
              {!isContactNav && (
                <source media="(max-width: 1023.98px)" srcSet={BRAND_LOGO.srcCompact} type="image/webp" />
              )}
              <img
                src={isContactNav ? BRAND_LOGO.srcOnDark : BRAND_LOGO.src}
                alt={BRAND_LOGO.alt}
                className="andela-nav__logo-img"
                width={BRAND_LOGO.width}
                height={BRAND_LOGO.height}
                decoding="async"
              />
            </picture>
          </Link>

          <ul className="andela-nav__center">
            <li>
              <div
                ref={servicesRef}
                className="andela-nav__item"
                onMouseEnter={openServices}
                onMouseLeave={scheduleCloseServices}
                onBlur={onServicesBlur}
              >
                <button
                  type="button"
                  className={`andela-nav__link andela-nav__link--trigger${isServicesActive ? ' andela-nav__link--active' : ''}`}
                  aria-expanded={servicesOpen}
                  aria-controls="nav-services-panel"
                  onClick={() => setServicesOpen((v) => !v)}
                >
                  {t('nav.services')}
                  <ChevronDown size={15} aria-hidden className="andela-nav__chevron" />
                </button>

                <div
                  id="nav-services-panel"
                  className={`andela-nav__dropdown${servicesOpen ? ' andela-nav__dropdown--visible' : ''}`}
                  hidden={!servicesOpen}
                >
                  <div className="andela-nav__dropdown-grid">
                    <ul className="andela-nav__dropdown-list">
                      {SERVICE_ITEMS.map(({ key, Icon }) => (
                        <li key={key}>
                          <Link to="/services" className="andela-nav__dropdown-row">
                            <span className="andela-nav__dropdown-icon">
                              <Icon size={18} aria-hidden />
                            </span>
                            <span>
                              <span className="andela-nav__dropdown-row-title">
                                {t(`landing.services.items.${key}.title`)}
                              </span>
                              <span className="andela-nav__dropdown-row-sub">
                                {t(`landing.services.items.${key}.short`)}
                              </span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="andela-nav__dropdown-promo">
                      <p className="andela-nav__dropdown-promo-title">{t('landing.nav.promoTitle')}</p>
                      <p className="andela-nav__dropdown-promo-text">{t('landing.nav.promoText')}</p>
                      <Link to={QUOTE_PATH} className="andela-nav__dropdown-promo-btn">
                        {t('landing.nav.cta')} <ArrowRight size={15} aria-hidden />
                      </Link>
                      <Link to="/services" className="andela-nav__dropdown-all">
                        {t('landing.nav.allServices')}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </li>

            {NAV_LINKS.map((link) => {
              const active = link.match(pathname);
              return (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={`andela-nav__link${active ? ' andela-nav__link--active' : ''}`}
                    aria-current={active ? 'page' : undefined}
                  >
                    {t(link.labelKey, link.fallback)}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="andela-nav__right">
            <LanguageSwitcher variant="public" />
            <Link to="/login" className="andela-nav__btn andela-nav__btn--login">
              {t('nav.login')}
            </Link>
            <Link to={QUOTE_PATH} className="andela-nav__btn andela-nav__btn--contact">
              {t('landing.nav.cta')}
            </Link>
            <button
              type="button"
              className="andela-nav__burger"
              aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={mobileOpen}
              aria-controls="nav-mobile-panel"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={22} aria-hidden /> : <Menu size={22} aria-hidden />}
            </button>
          </div>
        </nav>

        <div
          id="nav-mobile-panel"
          className={`andela-nav__mobile${mobileOpen ? ' andela-nav__mobile--open' : ''}`}
          hidden={!mobileOpen}
        >
          <p className="andela-nav__mobile-label">{t('landing.nav.servicesMenu')}</p>
          <div className="andela-nav__mobile-services">
            {SERVICE_ITEMS.map(({ key, Icon }) => (
              <Link key={key} to="/services" className="andela-nav__mobile-service">
                <Icon size={18} aria-hidden />
                <span>{t(`landing.services.items.${key}.title`)}</span>
              </Link>
            ))}
          </div>
          <div className="andela-nav__mobile-links">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={link.match(pathname) ? 'andela-nav__mobile-link--active' : ''}
              >
                {t(link.labelKey, link.fallback)}
              </Link>
            ))}
          </div>
          <div className="andela-nav__mobile-footer">
            <LanguageSwitcher variant="public" />
            <Link to="/login" className="andela-nav__btn andela-nav__btn--login">
              {t('nav.login')}
            </Link>
          </div>
          <Link to={QUOTE_PATH} className="andela-nav__btn andela-nav__btn--contact andela-nav__btn--block">
            {t('landing.nav.cta')}
          </Link>
        </div>
      </header>
    </>
  );
}
