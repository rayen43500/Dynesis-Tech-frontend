import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND_LOGO } from '../../brand/logo';
import './splash-screen.css';

interface SplashScreenProps {
  /** Minimum time the brand intro stays on screen, in ms (default 1100). */
  minDuration?: number;
  /** Show the intro on mount (default true). */
  enabled?: boolean;
}

const EXIT_MS = 700;

/**
 * Brand intro shown once per session: the client's TD mark settles in, the
 * "DYNESISTECH / SOFTWARE ENGINEERING" block slides out from behind it, a hairline
 * fills, then the panel lifts away like a curtain.
 * Click, tap or any key skips it. Transform / opacity / clip-path only.
 */
export function SplashScreen({ minDuration = 1100, enabled = true }: SplashScreenProps) {
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>(enabled ? 'in' : 'gone');
  const leaving = useRef(false);

  const leave = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    setPhase('out');
    window.setTimeout(() => setPhase('gone'), EXIT_MS);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const start = performance.now();
    let timer: number | undefined;

    // Leave once the page has loaded AND the intro has played its minimum time.
    const schedule = () => {
      const wait = Math.max(0, minDuration - (performance.now() - start));
      timer = window.setTimeout(leave, wait);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    // Never hold the visitor longer than 2.6 s, even on a slow network.
    const cap = window.setTimeout(leave, 2600);

    const onKey = () => leave();
    window.addEventListener('keydown', onKey);
    document.documentElement.classList.add('dt-splash-lock');

    return () => {
      window.removeEventListener('load', schedule);
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(timer);
      window.clearTimeout(cap);
    };
  }, [enabled, minDuration, leave]);

  useEffect(() => {
    if (phase !== 'in') document.documentElement.classList.remove('dt-splash-lock');
  }, [phase]);

  if (phase === 'gone') return null;

  return (
    <div
      className={`dt-splash${phase === 'out' ? ' dt-splash--out' : ''}`}
      role="status"
      aria-label="Chargement de Dynesis Tech"
      onClick={leave}
      style={{ ['--dt-splash-min' as string]: `${minDuration}ms` }}
    >
      <div className="dt-splash__glow" aria-hidden="true" />

      <div className="dt-splash__center">
        <div className="dt-splash__logo">
          <img
            className="dt-splash__mark"
            src={BRAND_LOGO.markOnDark}
            alt=""
            width={216}
            height={160}
            decoding="async"
          />
          <span className="dt-splash__mask">
            <img
              className="dt-splash__word"
              src={BRAND_LOGO.wordmarkOnDark}
              alt={BRAND_LOGO.alt}
              width={618}
              height={96}
              decoding="async"
            />
          </span>
        </div>

        <span className="dt-splash__bar" aria-hidden="true">
          <span className="dt-splash__bar-fill" />
        </span>
      </div>
    </div>
  );
}
