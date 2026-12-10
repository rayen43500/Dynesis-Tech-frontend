/// <reference types="node" />
/**
 * Pre-rendering entry (build time only, run by scripts/prerender.mjs in Node).
 * Renders a public page to HTML with the same provider tree as the browser (src/main.tsx), so the
 * browser hydrates the HTML instead of rebuilding it. Data from the API is not fetched here: pages are
 * rendered with their built-in copy (i18n) and the browser fills API content in after hydration.
 */
import React from 'react';
import { Writable } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { QueryClient } from '@tanstack/react-query';

import { AppTree } from './app/bootstrap';
import { AppErrorBoundary } from './app/providers/AppErrorBoundary';
import { AppRoutes } from './app/routes/index';
import { LANGUAGES, basenameFor, languageFromPath, localizedPath } from './shared/i18n/locale';
import { PUBLIC_PAGES, SITE_URL, absoluteUrl, getPageSeo, renderSeoTags } from './shared/seo/seo';

export { PUBLIC_PAGES, SITE_URL, LANGUAGES, localizedPath, absoluteUrl };

/** Every URL to pre-render: each public page in each language ('/', '/services', '/en/', '/en/services', …). */
export function prerenderUrls(): string[] {
  return PUBLIC_PAGES.filter((page) => page.prerender).flatMap((page) =>
    LANGUAGES.map((language) => localizedPath(page.path, language))
  );
}

export type RenderResult = { html: string; head: string; language: string };

export function render(url: string): Promise<RenderResult> {
  const language = languageFromPath(url);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });

  const app = (
    <React.StrictMode>
      <AppErrorBoundary>
        <AppTree
          client={client}
          showSplash={false}
          initialLanguage={language}
          routes={<AppRoutes />}
          router={(children) => (
            <StaticRouter location={url} basename={basenameFor(language) || undefined}>
              {children}
            </StaticRouter>
          )}
        />
      </AppErrorBoundary>
    </React.StrictMode>
  );

  return new Promise<RenderResult>((resolve, reject) => {
    let html = '';
    const sink = new Writable({
      write(chunk, _encoding, done) {
        html += chunk.toString();
        done();
      },
      final(done) {
        resolve({ html, head: renderSeoTags(getPageSeo(url)), language });
        done();
      }
    });
    // onAllReady: wait for every lazy route chunk, so the HTML holds the whole page, not a fallback.
    const stream = renderToPipeableStream(app, {
      onAllReady() {
        stream.pipe(sink);
      },
      onShellError: reject,
      onError(error) {
        reject(error);
      }
    });
  });
}
