import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

import { useI18n } from '../../app/providers/I18nProvider';
import { localizedPath } from '../i18n/locale';
import { applySeoToDocument, getPageSeo } from './seo';

/** The full URL path of the current page, language prefix included (the router strips its basename). */
function useFullPath(): string {
  const { pathname } = useLocation();
  const { language } = useI18n();
  return localizedPath(pathname, language);
}

/**
 * Keeps <title>, meta description, canonical, hreflang, Open Graph and <html lang> in step with the
 * current route on client-side navigation. Pre-rendered pages already ship these tags in their HTML.
 */
export function SeoManager() {
  const fullPath = useFullPath();
  useEffect(() => {
    applySeoToDocument(getPageSeo(fullPath));
  }, [fullPath]);
  return null;
}

/** For pages whose title comes from the API (blog article, developer profile): override title / description. */
export function useSeoOverride(title?: string, description?: string) {
  const fullPath = useFullPath();
  useEffect(() => {
    if (!title) return;
    applySeoToDocument(getPageSeo(fullPath, { title: `${title} | Dynesis Tech`, description }));
  }, [fullPath, title, description]);
}
