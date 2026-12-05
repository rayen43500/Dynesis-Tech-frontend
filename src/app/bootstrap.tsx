import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';

import { queryClient } from './state/queryClient';
import { AuthProvider } from './providers/AuthProvider';
import { ThemeProvider } from './providers/ThemeProvider';
import { I18nProvider } from './providers/I18nProvider';

import { PlatformSettingsProvider } from './providers/PlatformSettingsProvider';
import { SplashScreen } from '../shared/ui/splash/SplashScreen';

import { AppRoutes } from './routes/index';

// Show the branded splash only on the first page load of a browser session:
// repeat visits render content immediately (better LCP and conversion).
const SPLASH_KEY = 'dt-splash-seen';
const showSplash = (() => {
  try {
    if (sessionStorage.getItem(SPLASH_KEY)) return false;
    sessionStorage.setItem(SPLASH_KEY, '1');
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
})();

export function AppBootstrap() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <QueryClientProvider client={queryClient}>
            <PlatformSettingsProvider>
              <SplashScreen enabled={showSplash} minDuration={1100} />
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </PlatformSettingsProvider>
          </QueryClientProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
