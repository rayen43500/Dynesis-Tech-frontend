import React from 'react';
import ReactDOM from 'react-dom/client';

import './styles/index.css';

import { AppBootstrap } from './app/bootstrap';
import { AppErrorBoundary } from './app/providers/AppErrorBoundary';
import { LANGUAGE_STORAGE_KEY, languageFromPath, switchLanguageUrl } from './shared/i18n/locale';

const container = document.getElementById('root')!;
// Public pages are pre-rendered at build time (scripts/prerender.mjs): their HTML is already on screen.
const prerendered = container.firstElementChild !== null;

function readStorage(storage: 'local' | 'session', key: string): string | null {
  try {
    return (storage === 'local' ? localStorage : sessionStorage).getItem(key);
  } catch {
    return null;
  }
}

// A visitor who chose English earlier and lands on a French address is taken to the English page.
const rememberedEnglish =
  readStorage('local', LANGUAGE_STORAGE_KEY) === 'en' && languageFromPath(window.location.pathname) === 'fr';

// The branded intro covers an empty page while the app loads, once per browser session. A pre-rendered
// page already shows its content, so it is not hidden behind the intro (better LCP and conversion).
const SPLASH_KEY = 'dt-splash-seen';
const showSplash = (() => {
  if (prerendered) return false;
  try {
    if (sessionStorage.getItem(SPLASH_KEY)) return false;
    sessionStorage.setItem(SPLASH_KEY, '1');
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return true;
  }
})();

const app = (
  <React.StrictMode>
    <AppErrorBoundary>
      <AppBootstrap showSplash={showSplash} />
    </AppErrorBoundary>
  </React.StrictMode>
);

if (rememberedEnglish) {
  window.location.replace(switchLanguageUrl(window.location, 'en'));
} else if (prerendered) {
  ReactDOM.hydrateRoot(container, app);
} else {
  ReactDOM.createRoot(container).render(app);
}
