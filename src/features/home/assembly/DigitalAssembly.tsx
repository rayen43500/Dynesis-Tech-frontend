import React, { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { afterIntro } from '../landing/useMoment';
import type { FaceWords } from './draw';
import { TIMELINE_LENGTH } from './parts';
import { AssemblyStore, clamp01 } from './store';
import './assembly.css';

// three.js and the scene arrive in their own chunk, once the page is up
const AssemblyScene = lazy(() => import('./AssemblyScene'));

/** GSAP and ScrollTrigger, loaded with the scene (the same chunk), registered once. */
let gsapLoad: Promise<{
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
}> | null = null;
function loadGsap() {
  gsapLoad ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([core, scroll]) => {
    core.gsap.registerPlugin(scroll.ScrollTrigger);
    return { gsap: core.gsap, ScrollTrigger: scroll.ScrollTrigger };
  });
  return gsapLoad;
}

/** Shown only where WebGL is missing: the finished page, rendered from the scene itself. */
const STILL = '/images/hero/digital-assembly-page.webp';

function hasWebGL() {
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Development only: /?assembly=still&p=1 draws one fixed frame (p: 0 = components, 1 = page). */
function stillRequest(): number | null {
  if (!import.meta.env.DEV) return null;
  const query = new URLSearchParams(window.location.search);
  if (query.get('assembly') !== 'still') return null;
  const p = Number(query.get('p') ?? '1');
  return Number.isFinite(p) ? clamp01(p) : 1;
}

/** If WebGL fails along the way, the still takes over: the hero never shows an empty frame. */
class SceneBoundary extends React.Component<{ onError: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Mode = 'waiting' | 'loading' | 'live' | 'still';

export function DigitalAssembly({ words }: { words: FaceWords }) {
  const { t } = useTranslation();
  const pin = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const store = useMemo(() => new AssemblyStore(), []);
  // development only: the state is readable from the console (and by the checks)
  if (import.meta.env.DEV) (window as unknown as { __dtAssembly?: AssemblyStore }).__dtAssembly = store;
  const fixed = useMemo(() => stillRequest(), []);
  const [mode, setMode] = useState<Mode>('waiting');
  const live = mode === 'live';
  const interactive = live && fixed === null && store.motion;

  // WebGL where it is there; the scene loads once the brand intro has lifted and the page is idle
  useEffect(() => {
    if (fixed !== null) {
      store.fixed = fixed;
      store.motion = false;
      store.parallax = false;
      setMode('loading');
      return;
    }
    if (!hasWebGL()) {
      setMode('still');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    store.motion = !reduced;
    store.parallax = !reduced && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let cancelled = false;
    let idle = 0;
    let timer = 0;
    afterIntro().then(() => {
      if (cancelled) return;
      const go = () => {
        if (!cancelled) setMode('loading');
      };
      // Safari has no requestIdleCallback: a short timer instead
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(go, { timeout: 1200 });
      else timer = setTimeout(go, 300) as unknown as number;
    });
    return () => {
      cancelled = true;
      if (idle) window.cancelIdleCallback(idle);
      if (timer) clearTimeout(timer);
    };
  }, [fixed, store]);

  // Scrolling down, the stage stays pinned in view while the page comes apart; scrolling back up,
  // it forms again. A layout effect, so the pin is undone before React removes the element.
  useLayoutEffect(() => {
    const el = pin.current;
    // on a phone the page simply stays assembled (a tap replays it): a pinned screen there would
    // mostly show empty space around a small stage
    if (!interactive || !el || window.matchMedia('(max-width: 767px)').matches) return;
    let cancelled = false;
    let tween: gsap.core.Tween | null = null;
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      tween = gsap.to(store, {
        scatter: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          pin: el,
          // the stage's centre on the middle of the space under the navigation bar
          start: 'center 54%',
          // a short run: half a screen of scrolling takes the page apart
          end: '+=50%',
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      });
      ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
      tween?.scrollTrigger?.kill(true);
      tween?.kill();
      store.scatter = 0;
    };
  }, [interactive, store]);

  // Click: the page comes apart and assembles again. Drag (mouse or finger): it turns with you.
  const replay = () => {
    loadGsap().then(({ gsap }) => {
      gsap.killTweensOf(store, 'intro');
      gsap
        .timeline()
        .to(store, { intro: 0, duration: 0.9 * store.intro, ease: 'power2.inOut' })
        .to(store, { intro: 1, duration: TIMELINE_LENGTH, ease: 'none' });
    });
  };

  useEffect(() => {
    const el = stage.current;
    if (!interactive || !el) return;
    type Press = { id: number; x: number; y: number; at: number; yaw: number; pitch: number; lx: number; ly: number; lt: number };
    let press: Press | null = null;
    // a drag across ~half the stage turns the page by about one radian
    const perPx = () => 1.8 / Math.max(360, el.clientWidth);

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const now = performance.now();
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, at: now, yaw: store.yaw, pitch: store.pitch, lx: e.clientX, ly: e.clientY, lt: now };
      store.velYaw = 0;
      store.velPitch = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const dx = e.clientX - press.x;
      const dy = e.clientY - press.y;
      if (!store.dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        store.dragging = true;
        el.classList.add('is-dragging');
        el.setPointerCapture(e.pointerId);
      }
      const k = perPx();
      store.yaw = press.yaw + dx * k;
      store.pitch = press.pitch + dy * k * 0.55;
      const now = performance.now();
      const dt = Math.max(8, now - press.lt) / 1000;
      store.velYaw = ((e.clientX - press.lx) * k) / dt;
      store.velPitch = ((e.clientY - press.ly) * k * 0.55) / dt;
      press.lx = e.clientX;
      press.ly = e.clientY;
      press.lt = now;
    };
    const onEnd = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      const quick = performance.now() - press.at < 500;
      press = null;
      if (store.dragging) {
        store.dragging = false;
        store.releasedAt = performance.now();
        el.classList.remove('is-dragging');
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
        return;
      }
      if (e.type === 'pointerup' && quick) replay();
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onEnd);
    el.addEventListener('pointercancel', onEnd);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onEnd);
      el.removeEventListener('pointercancel', onEnd);
      store.dragging = false;
    };
  }, [interactive, store]);

  // the pointer tilts the camera a few degrees (fine pointers only)
  useEffect(() => {
    if (!live || !store.parallax) return;
    const onPointer = (e: PointerEvent) => {
      store.px = (e.clientX / window.innerWidth) * 2 - 1;
      store.py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, [live, store]);

  const showScene = mode === 'loading' || live;

  return (
    <div className={`dt-asm${live ? ' is-live' : ''}${interactive ? ' is-interactive' : ''}${fixed !== null ? ' is-still-render' : ''}`}>
      {/* pinned while the page comes apart: its children change, never its place in .dt-asm */}
      <div className="dt-asm__pin" ref={pin}>
        <div className="dt-asm__stage" ref={stage} role="img" aria-label={t('landing.assembly.aria')}>
          {mode === 'still' ? <img className="dt-asm__still" src={STILL} alt="" width={1800} height={1029} decoding="async" /> : null}
          {showScene ? (
            <SceneBoundary onError={() => setMode('still')}>
              <Suspense fallback={null}>
                <AssemblyScene store={store} words={words} onReady={() => setMode('live')} />
              </Suspense>
            </SceneBoundary>
          ) : null}
        </div>
        {interactive ? (
          <button type="button" className="dt-asm__replay" onClick={replay}>
            {t('landing.assembly.replay')}
          </button>
        ) : null}
      </div>
    </div>
  );
}
