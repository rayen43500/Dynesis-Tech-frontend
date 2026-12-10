import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider, type QueryClient } from '@tanstack/react-query';

import { queryClient as browserQueryClient } from './state/queryClient';
import { AuthProvider } from './providers/AuthProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { I18nProvider, useI18n } from './providers/I18nProvider';

import { PlatformSettingsProvider } from './providers/PlatformSettingsProvider';
import { SplashScreen } from '../shared/ui/splash/SplashScreen';
import { SeoManager } from '../shared/seo/SeoManager';
import { basenameFor, type Language } from '../shared/i18n/locale';

import { AppRoutes } from './routes/index';

type AppTreeProps = {
  /** Wraps the routed part of the app: BrowserRouter in the browser, StaticRouter when pre-rendering. */
  router: (children: React.ReactNode) => React.ReactNode;
  routes: React.ReactNode;
  client: QueryClient;
  showSplash: boolean;
  initialLanguage?: Language;
};

/** The provider tree, shared by the browser entry (main.tsx) and the pre-renderer (entry-server.tsx). */
export function AppTree({ router, routes, client, showSplash, initialLanguage }: AppTreeProps) {
  return (
    <ThemeProvider>
      <I18nProvider initialLanguage={initialLanguage}>
        <AuthProvider>
          <QueryClientProvider client={client}>
            <PlatformSettingsProvider>
              <SplashScreen enabled={showSplash} minDuration={1100} />
              {router(
                <>
                  <SeoManager />
                  {routes}
                </>
              )}
            </PlatformSettingsProvider>
          </QueryClientProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

/**
 * English pages live under /en: the router's basename follows the language, so every <Link to="/contact">
 * stays in the visitor's language. Switching language remounts the router on the new basename.
 */
function LocalizedBrowserRouter({ children }: { children: React.ReactNode }) {
  const { language } = useI18n();
  return (
    <BrowserRouter key={language} basename={basenameFor(language) || undefined}>
      {children}
    </BrowserRouter>
  );
}

export function AppBootstrap({ showSplash }: { showSplash: boolean }) {
  return (
    <AppTree
      client={browserQueryClient}
      showSplash={showSplash}
      routes={<AppRoutes />}
      router={(children) => <LocalizedBrowserRouter>{children}</LocalizedBrowserRouter>}
    />
  );
}
