import { useEffect, type RefObject } from 'react';

/**
 * Mounts one taste-skill "moment" (public/assets/moments, the kit's files unchanged) on a host
 * element marked data-moment="<id>". The kit's loader is a plain ES module served from /public, so
 * it is imported at runtime, never bundled. Moments start once the brand intro has lifted, so the
 * visitor sees them; they are torn down when the host leaves the page (SPA navigation).
 *
 * The host's children must not be re-rendered by React while mounted: give the host a `key` that
 * changes with its words (the language), so React swaps in a fresh element instead.
 */
type MomentApi = { destroy?: () => void };
type MomentHost = HTMLElement & { __moment?: MomentApi; __momentP?: Promise<unknown> };
type MomentsModule = { mount: (el: Element) => Promise<unknown> };

const LOADER_PATH = '/assets/moments/moments.js';
let loader: Promise<MomentsModule> | null = null;

function loadMoments(): Promise<MomentsModule> {
  // A full URL (origin included), not a bare "/assets/…" path: in dev, Vite appends "?import" to
  // a dynamic import that starts with "/" and then refuses to serve a /public file as a module.
  // A full URL is left as written, so the dev server and the build both serve the plain file.
  const url = new URL(LOADER_PATH, window.location.origin).href;
  loader ??= (import(/* @vite-ignore */ url) as Promise<MomentsModule>).catch((error: unknown) => {
    loader = null; // let a later visit try again
    throw error;
  });
  return loader;
}

export function afterIntro(): Promise<void> {
  const html = document.documentElement;
  if (!html.classList.contains('dt-splash-lock')) return Promise.resolve();
  return new Promise((resolve) => {
    const watch = new MutationObserver(() => {
      if (html.classList.contains('dt-splash-lock')) return;
      watch.disconnect();
      resolve();
    });
    watch.observe(html, { attributes: true, attributeFilter: ['class'] });
  });
}

export function useMoment(ref: RefObject<HTMLElement>, key?: unknown) {
  useEffect(() => {
    const el = ref.current as MomentHost | null;
    if (!el) return;
    let cancelled = false;

    afterIntro()
      .then(loadMoments)
      .then((moments) => (!cancelled && el.isConnected ? moments.mount(el) : null))
      .catch(() => {
        /* the host already reads as written: a moment only adds motion */
      });

    return () => {
      cancelled = true;
      try {
        el.__moment?.destroy?.();
      } catch {
        /* already gone */
      }
      delete el.__moment;
      delete el.__momentP;
      el.removeAttribute('data-moment-mounted');
    };
  }, [ref, key]);
}
