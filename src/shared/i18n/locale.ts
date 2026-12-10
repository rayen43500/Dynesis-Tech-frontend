/**
 * Language ⇄ URL mapping. French is the default language and lives at the root (/services);
 * English lives under /en (/en/services). The URL is the single source of truth for the language,
 * so every page has one stable address per language (canonical + hreflang, pre-rendering).
 *
 * Safe to import on the server: no browser API is touched at module level.
 */
export type Language = 'fr' | 'en';

export const LANGUAGES: readonly Language[] = ['fr', 'en'];
export const DEFAULT_LANGUAGE: Language = 'fr';
export const LANGUAGE_STORAGE_KEY = 'language';

const EN_PREFIX = '/en';

export function isLanguage(value: unknown): value is Language {
  return value === 'fr' || value === 'en';
}

/** '/en', '/en/…' → 'en'; anything else → 'fr'. */
export function languageFromPath(pathname: string): Language {
  return pathname === EN_PREFIX || pathname.startsWith(`${EN_PREFIX}/`) ? 'en' : DEFAULT_LANGUAGE;
}

/** The router basename for a language ('' for French, '/en' for English). */
export function basenameFor(language: Language): string {
  return language === 'en' ? EN_PREFIX : '';
}

/** '/en/services' → '/services', '/en' → '/', '/services' → '/services'. */
export function stripLanguagePrefix(pathname: string): string {
  if (languageFromPath(pathname) !== 'en') return pathname || '/';
  const rest = pathname.slice(EN_PREFIX.length);
  return rest === '' ? '/' : rest;
}

/**
 * The address of a route in a given language. `path` is a route path without language prefix.
 * The English home page is '/en/' (trailing slash: it is a folder on the static host).
 */
export function localizedPath(path: string, language: Language): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (language === DEFAULT_LANGUAGE) return clean;
  return clean === '/' ? `${EN_PREFIX}/` : `${EN_PREFIX}${clean}`;
}

/** The current URL rewritten for another language, keeping query string and hash. */
export function switchLanguageUrl(location: Pick<Location, 'pathname' | 'search' | 'hash'>, language: Language): string {
  return localizedPath(stripLanguagePrefix(location.pathname), language) + location.search + location.hash;
}
