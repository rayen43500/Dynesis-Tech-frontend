/**
 * Per-page SEO metadata: unique <title> and description per page and per language, canonical URL,
 * hreflang alternates and robots directive. One source of truth used twice:
 *  - at build time by the pre-renderer (scripts/prerender.mjs), which writes the tags into each HTML file;
 *  - in the browser by <SeoManager />, which keeps <head> in step on client-side navigation.
 *
 * Safe to import on the server: no browser API is touched at module level.
 */
import { DEFAULT_LANGUAGE, LANGUAGES, languageFromPath, localizedPath, stripLanguagePrefix, type Language } from '../i18n/locale';

export const SITE_URL = 'https://dynesistech.com';
export const SITE_NAME = 'Dynesis Tech';
export const OG_IMAGE = `${SITE_URL}/images/dynesistech.png`;

type Localized = Record<Language, string>;

export type PublicPage = {
  /** Route path without language prefix. */
  path: string;
  title: Localized;
  description: Localized;
  /** Pre-rendered at build time and listed in the sitemap. */
  prerender: boolean;
  /** Sitemap priority (0.0 – 1.0). */
  priority: number;
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly';
};

/** Public, indexable pages. Keep titles ≤ 60 characters and descriptions ≤ 160 characters. */
export const PUBLIC_PAGES: PublicPage[] = [
  {
    path: '/',
    title: {
      fr: 'Dynesis Tech — Agence web, mobile, SaaS & IA sur mesure',
      en: 'Dynesis Tech — Custom web, mobile, SaaS & AI agency'
    },
    description: {
      fr: 'Sites, applications mobiles, SaaS et solutions IA sur mesure, conçus par des ingénieurs seniors. Devis gratuit sous 24 h, sans engagement.',
      en: 'Custom websites, mobile apps, SaaS and AI solutions built by senior engineers. Free quote within 24 hours, no commitment.'
    },
    prerender: true,
    priority: 1,
    changefreq: 'weekly'
  },
  {
    path: '/services',
    title: {
      fr: 'Services & tarifs — Sites, apps et SaaS | Dynesis Tech',
      en: 'Services & pricing — Websites, apps, SaaS | Dynesis Tech'
    },
    description: {
      fr: 'Site vitrine, application sur mesure, SaaS, blockchain : nos offres et des tarifs clairs pour chaque type de projet. Devis gratuit sous 24 h.',
      en: 'Showcase websites, custom apps, SaaS and blockchain: our offers and clear pricing for every type of project. Free quote within 24 hours.'
    },
    prerender: true,
    priority: 0.9,
    changefreq: 'monthly'
  },
  {
    path: '/portfolio',
    title: {
      fr: 'Réalisations — Projets web, mobile et SaaS | Dynesis Tech',
      en: 'Portfolio — Web, mobile and SaaS projects | Dynesis Tech'
    },
    description: {
      fr: 'Les sites, applications mobiles et plateformes SaaS conçus et livrés par l’équipe Dynesis Tech pour ses clients.',
      en: 'The websites, mobile apps and SaaS platforms designed and delivered by the Dynesis Tech team for its clients.'
    },
    prerender: true,
    priority: 0.8,
    changefreq: 'monthly'
  },
  {
    path: '/work-with-us',
    title: {
      fr: 'Demander un devis gratuit | Dynesis Tech',
      en: 'Request a free quote | Dynesis Tech'
    },
    description: {
      fr: 'Décrivez votre projet de site, d’application mobile ou de SaaS en quelques questions : estimation détaillée gratuite sous 24 h, sans engagement.',
      en: 'Describe your website, mobile app or SaaS project in a few questions: free detailed estimate within 24 hours, no commitment.'
    },
    prerender: true,
    priority: 0.9,
    changefreq: 'monthly'
  },
  {
    path: '/developers',
    title: {
      fr: 'Nos ingénieurs — L’équipe de développement | Dynesis Tech',
      en: 'Our engineers — The development team | Dynesis Tech'
    },
    description: {
      fr: 'Les ingénieurs seniors de Dynesis Tech : développeurs web, mobile, cloud et IA sélectionnés pour la qualité de leur code.',
      en: 'Meet the senior engineers of Dynesis Tech: web, mobile, cloud and AI developers selected for the quality of their code.'
    },
    prerender: true,
    priority: 0.6,
    changefreq: 'monthly'
  },
  {
    path: '/blog',
    title: {
      fr: 'Blog — Développement web, mobile, cloud & IA | Dynesis Tech',
      en: 'Blog — Web, mobile, cloud & AI development | Dynesis Tech'
    },
    description: {
      fr: 'Articles, retours d’expérience et analyses de l’équipe Dynesis Tech sur le développement web et mobile, le SaaS, le cloud et l’IA.',
      en: 'Articles, case studies and insights from the Dynesis Tech team on web and mobile development, SaaS, cloud and AI.'
    },
    prerender: true,
    priority: 0.7,
    changefreq: 'weekly'
  },
  {
    path: '/contact',
    title: {
      fr: 'Contact — Parlons de votre projet | Dynesis Tech',
      en: 'Contact — Let’s talk about your project | Dynesis Tech'
    },
    description: {
      fr: 'Contactez l’équipe Dynesis Tech, basée à Paris, pour parler de votre projet web, mobile, SaaS ou IA. Devis gratuit sous 24 h.',
      en: 'Get in touch with the Paris-based Dynesis Tech team about your web, mobile, SaaS or AI project. Free quote within 24 hours.'
    },
    prerender: true,
    priority: 0.8,
    changefreq: 'yearly'
  },
  {
    path: '/privacy-policy',
    title: {
      fr: 'Politique de confidentialité | Dynesis Tech',
      en: 'Privacy policy | Dynesis Tech'
    },
    description: {
      fr: 'Comment Dynesis Tech collecte, utilise et protège vos données personnelles, conformément au RGPD.',
      en: 'How Dynesis Tech collects, uses and protects your personal data, in line with the GDPR.'
    },
    prerender: true,
    priority: 0.2,
    changefreq: 'yearly'
  }
];

/** Public pages whose content comes from the API (indexable, not pre-rendered). */
const DYNAMIC_PUBLIC_PREFIXES = ['/blog/', '/developers/'];

/** Never indexed: account, auth and dashboard areas. */
const PRIVATE_PREFIXES = ['/login', '/register', '/activate', '/dashboard', '/admin', '/client', '/403'];

export type PageSeo = {
  language: Language;
  title: string;
  description: string;
  /** Absolute canonical URL, or null when the page must not be indexed. */
  canonical: string | null;
  /** hreflang → absolute URL (fr, en, x-default), empty when the page must not be indexed. */
  alternates: Array<{ hreflang: string; href: string }>;
  robots: string;
  ogLocale: string;
  ogLocaleAlternate: string;
};

const OG_LOCALES: Record<Language, string> = { fr: 'fr_FR', en: 'en_US' };

function normalize(path: string): string {
  if (path.length > 1 && path.endsWith('/')) return path.replace(/\/+$/, '') || '/';
  return path || '/';
}

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

function alternatesFor(path: string) {
  return [
    ...LANGUAGES.map((lang) => ({ hreflang: lang, href: absoluteUrl(localizedPath(path, lang)) })),
    { hreflang: 'x-default', href: absoluteUrl(localizedPath(path, DEFAULT_LANGUAGE)) }
  ];
}

const NOT_FOUND: Localized = { fr: 'Page introuvable | Dynesis Tech', en: 'Page not found | Dynesis Tech' };

/** SEO metadata for any URL path (with or without the /en prefix). */
export function getPageSeo(pathname: string, overrides?: { title?: string; description?: string }): PageSeo {
  const language = languageFromPath(pathname);
  const path = normalize(stripLanguagePrefix(pathname));
  const home = PUBLIC_PAGES[0];
  const page = PUBLIC_PAGES.find((p) => p.path === path);
  const isDynamic = DYNAMIC_PUBLIC_PREFIXES.some((prefix) => path.startsWith(prefix));
  const isPrivate = PRIVATE_PREFIXES.some((prefix) => path === prefix.replace(/\/$/, '') || path.startsWith(prefix));
  const indexable = Boolean(page) || (isDynamic && !isPrivate);

  const base = {
    language,
    ogLocale: OG_LOCALES[language],
    ogLocaleAlternate: OG_LOCALES[language === 'fr' ? 'en' : 'fr']
  };

  if (!indexable) {
    return {
      ...base,
      title: overrides?.title || (isPrivate ? `${SITE_NAME}` : NOT_FOUND[language]),
      description: overrides?.description || home.description[language],
      canonical: null,
      alternates: [],
      robots: 'noindex, nofollow'
    };
  }

  return {
    ...base,
    title: overrides?.title || page?.title[language] || home.title[language],
    description: overrides?.description || page?.description[language] || home.description[language],
    canonical: absoluteUrl(localizedPath(path, language)),
    alternates: alternatesFor(path),
    robots: 'index, follow, max-image-preview:large'
  };
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The per-page <head> tags as HTML (used by the pre-renderer). Marked data-seo so the client can update them. */
export function renderSeoTags(seo: PageSeo): string {
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" data-seo />`,
    `<meta name="robots" content="${seo.robots}" data-seo />`,
    seo.canonical ? `<link rel="canonical" href="${seo.canonical}" data-seo />` : '',
    ...seo.alternates.map((alt) => `<link rel="alternate" hreflang="${alt.hreflang}" href="${alt.href}" data-seo />`),
    `<meta property="og:title" content="${escapeHtml(seo.title)}" data-seo />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" data-seo />`,
    seo.canonical ? `<meta property="og:url" content="${seo.canonical}" data-seo />` : '',
    `<meta property="og:locale" content="${seo.ogLocale}" data-seo />`,
    `<meta property="og:locale:alternate" content="${seo.ogLocaleAlternate}" data-seo />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" data-seo />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" data-seo />`
  ];
  return tags.filter(Boolean).join('\n    ');
}

/** Browser only: rewrite the per-page <head> tags for the current page. */
export function applySeoToDocument(seo: PageSeo): void {
  if (typeof document === 'undefined') return;
  const head = document.head;
  document.title = seo.title;
  document.documentElement.lang = seo.language;
  head.querySelectorAll('[data-seo]').forEach((el) => el.remove());
  const fragment = document.createElement('template');
  fragment.innerHTML = renderSeoTags(seo).replace(/<title>.*?<\/title>/, '');
  const title = head.querySelector('title');
  head.insertBefore(fragment.content, title ? title.nextSibling : head.firstChild);
}
