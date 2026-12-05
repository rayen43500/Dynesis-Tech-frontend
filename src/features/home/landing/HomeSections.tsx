import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  Eye,
  FolderKanban,
  Gauge,
  Headset,
  Layers,
  LayoutDashboard,
  Lock,
  Play,
  Quote,
  Rocket,
  Settings,
  Users
} from 'lucide-react';

import { SERVICE_ITEMS } from './serviceItems';
import { useMoment } from './useMoment';
import { BRAND_LOGO } from '../../../shared/brand/logo';

/* ── Shared header ─────────────────────────────────────────── */
export function SectionHeader({
  eyebrow,
  title,
  sub,
  align = 'left',
  tone = 'light',
  id
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  id?: string;
}) {
  return (
    <header className={`dt-head dt-head--${align} dt-head--${tone}`}>
      <span className="dt-eyebrow">{eyebrow}</span>
      <h2 className="dt-h2" id={id}>
        {title}
      </h2>
      {sub ? <p className="dt-lead">{sub}</p> : null}
    </header>
  );
}

/* ── Hero visual: laptop with a live Dynesis dashboard (pure HTML/CSS/SVG) ── */
const DASH_NAV = [
  { key: 'dashboard', Icon: LayoutDashboard },
  { key: 'projects', Icon: FolderKanban },
  { key: 'team', Icon: Users },
  { key: 'deploys', Icon: Rocket },
  { key: 'reports', Icon: BarChart3 },
  { key: 'settings', Icon: Settings }
];
const CHART = [22, 34, 30, 46, 41, 58, 55, 70, 66, 84];

export function HeroVisual() {
  const { t } = useTranslation();
  const months = t('landing.dash.months').split(',');
  const w = 300;
  const h = 110;
  const step = w / (CHART.length - 1);
  const pts = CHART.map((v, i) => [i * step, h - (v / 100) * h] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L${w},${h} L0,${h} Z`;

  return (
    <div className="dt-hero-visual" aria-hidden="true">
      <div className="dt-hero-visual__halo" />
      <div className="dt-laptop">
        <div className="dt-laptop__screen">
          <span className="dt-laptop__cam" />
          <div className="dt-dash">
            <aside className="dt-dash__side">
              <div className="dt-dash__brand">
                <img className="dt-dash__logo" src={BRAND_LOGO.markOnDark} alt="" width={216} height={160} />
                <span>
                  DYNESIS <b>TECH</b>
                </span>
              </div>
              <ul>
                {DASH_NAV.map(({ key, Icon }, i) => (
                  <li key={key} className={i === 0 ? 'is-active' : undefined}>
                    <Icon size={11} />
                    {t(`landing.dash.nav.${key}`)}
                  </li>
                ))}
              </ul>
            </aside>

            <div className="dt-dash__main">
              <div className="dt-dash__top">
                <span className="dt-dash__title">{t('landing.dash.title')}</span>
                <span className="dt-dash__user">
                  <Bell size={11} />
                  <i>DT</i>
                </span>
              </div>

              <div className="dt-dash__kpis">
                <div className="dt-kpi">
                  <span className="dt-kpi__label">
                    <FolderKanban size={10} /> {t('landing.dash.active')}
                  </span>
                  <strong>12</strong>
                </div>
                <div className="dt-kpi">
                  <span className="dt-kpi__label">
                    <Rocket size={10} /> {t('landing.dash.releases')}
                  </span>
                  <strong>98 %</strong>
                </div>
                <div className="dt-kpi">
                  <span className="dt-kpi__label">
                    <Activity size={10} /> {t('landing.dash.uptime')}
                  </span>
                  <strong>99,9 %</strong>
                </div>
              </div>

              <div className="dt-dash__row">
                <div className="dt-dash__chart">
                  <span className="dt-dash__sub">{t('landing.dash.activity')}</span>
                  <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="dtArea" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#0080ff" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#0080ff" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    {[0.25, 0.5, 0.75].map((g) => (
                      <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} className="dt-dash__grid" />
                    ))}
                    <path d={area} fill="url(#dtArea)" />
                    <path d={line} className="dt-dash__line" pathLength={1} />
                    {pts.map(([x, y], i) => (i % 2 === 1 ? <circle key={i} cx={x} cy={y} r="2.6" className="dt-dash__dot" /> : null))}
                  </svg>
                  <div className="dt-dash__months">
                    {months.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </div>
                </div>
                <div className="dt-dash__donut">
                  <svg viewBox="0 0 36 36">
                    <circle cx="18" cy="18" r="15" className="dt-donut-track" />
                    <circle cx="18" cy="18" r="15" className="dt-donut-value" pathLength={100} strokeDasharray="87 100" />
                  </svg>
                  <span>
                    <small>{t('landing.dash.progress')}</small>
                    <b>87 %</b>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="dt-laptop__base">
          <span className="dt-laptop__notch" />
        </div>
      </div>
    </div>
  );
}

/* ── Technology logos (part of the hero, as in the client's mockup) ── */
// Real logos, standing still: a logo never moves (taste-skill).
const STACK = [
  { name: 'React', file: 'react' },
  { name: 'Node.js', file: 'nodejs' },
  { name: 'Python', file: 'python' },
  { name: 'MongoDB', file: 'mongodb' },
  { name: 'AWS', file: 'aws' },
  { name: 'Docker', file: 'docker' },
  { name: 'Kubernetes', file: 'kubernetes' }
];

export function TechStrip() {
  const { t } = useTranslation();
  return (
    <div className="dt-stack">
      <div className="wrap dt-container dt-stack__inner">
        <p className="dt-stack__label" id="dt-stack-label">
          {t('landing.stack.label')}
        </p>
        <ul className="dt-stack__list" aria-labelledby="dt-stack-label">
          {STACK.map(({ name, file }) => (
            <li key={file}>
              <img src={`/images/tech/${file}.svg`} alt="" width={28} height={28} decoding="async" />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ── Commitments / numbers (closes the hero) ───────────────── */
const STAT_ICONS = [Rocket, Layers, Users, Headset];

export function StatsBand() {
  const { t, i18n } = useTranslation();
  const figures = useRef<HTMLDListElement>(null);
  // Dealt moment (taste-skill): the figures roll once like an odometer when the row comes on screen.
  useMoment(figures, i18n.language);
  return (
    <div className="dt-hero__stats">
      <div className="wrap dt-container">
        <dl
          className="dt-stats"
          aria-label={t('landing.stats.aria')}
          data-moment="counter-rolls"
          data-moment-opts='{"duration": 1400, "stagger": 90}'
          ref={figures}
          key={i18n.language}
        >
          {STAT_ICONS.map((Icon, i) => (
            <div key={i} className="dt-stats__item">
              <Icon className="dt-stats__icon" size={30} strokeWidth={1.6} aria-hidden />
              <div className="dt-stats__text">
                <dt className="dt-stats__label">{t(`landing.stats.${i + 1}.label`)}</dt>
                <dd className="dt-stats__value" data-count>
                  {t(`landing.stats.${i + 1}.value`)}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* ── Services ──────────────────────────────────────────────── */
export function ServicesGrid() {
  const { t, i18n } = useTranslation();
  const formats = t('landing.formats')
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);
  const row = useRef<HTMLDivElement>(null);
  // Dealt moment (taste-skill): one row of real words moving slowly, with its own pause button.
  useMoment(row, i18n.language);
  return (
    <section className="dt-section" id="expertises" aria-labelledby="dt-services-title">
      <div className="wrap dt-container">
        <div className="dt-split-head">
          <SectionHeader
            id="dt-services-title"
            eyebrow={t('landing.services.eyebrow')}
            title={t('landing.services.title')}
            sub={t('landing.services.sub')}
          />
          <Link to="/services" className="dt-link-arrow">
            {t('landing.services.cta')} <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <ul className="dt-services">
          {SERVICE_ITEMS.map(({ key, Icon }, i) => (
            <li key={key}>
              <Link to="/services" className="dt-service">
                <span className="dt-service__icon">
                  <Icon size={22} aria-hidden />
                </span>
                <h3 className="dt-service__title">{t(`landing.services.items.${key}.title`)}</h3>
                <p className="dt-service__desc">{t(`landing.services.items.${key}.desc`)}</p>
                <span className="dt-service__more">
                  {t('home.services.ctaFallback')} <ArrowUpRight size={16} aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div
          className="dt-formats"
          data-moment="marquee-row"
          data-moment-opts='{"speed": 36, "gap": 56}'
          ref={row}
          key={i18n.language}
        >
          <ul className="mo-mq__track" aria-label={t('landing.formatsLabel')}>
            {formats.map((word) => (
              <li key={word}>{word}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ── Why us ────────────────────────────────────────────────── */
const WHY_ICONS = [Users, Eye, Gauge, Lock];
const REPORT = [
  { key: 'perf', score: 98 },
  { key: 'a11y', score: 100 },
  { key: 'bp', score: 100 },
  { key: 'seo', score: 100 }
];

export function WhySection() {
  const { t } = useTranslation();
  return (
    <section className="dt-section dt-section--soft" aria-labelledby="dt-why-title">
      <div className="wrap dt-container dt-why">
        <div>
          <SectionHeader
            id="dt-why-title"
            eyebrow={t('landing.why.eyebrow')}
            title={t('landing.why.title')}
            sub={t('landing.why.sub')}
          />
          <ul className="dt-why__list">
            {WHY_ICONS.map((Icon, i) => (
              <li key={i} className="dt-why__item">
                <span className="dt-why__icon">
                  <Icon size={20} aria-hidden />
                </span>
                <div>
                  <h3>{t(`landing.why.${i + 1}.title`)}</h3>
                  <p>{t(`landing.why.${i + 1}.desc`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <figure className="dt-report">
          <div className="dt-report__head">
            <span>{t('landing.why.report.title')}</span>
            <span className="dt-report__tag">
              <span className="dt-pulse" /> live
            </span>
          </div>
          <div className="dt-report__grid">
            {REPORT.map(({ key, score }) => (
              <div key={key} className="dt-report__gauge">
                <span className="dt-gauge" style={{ '--v': score } as React.CSSProperties}>
                  <b>{score}</b>
                </span>
                <span className="dt-report__label">{t(`landing.why.report.${key}`)}</span>
              </div>
            ))}
          </div>
        </figure>
      </div>
    </section>
  );
}

/* ── Process ───────────────────────────────────────────────── */
export function ProcessSection() {
  const { t } = useTranslation();
  return (
    <section className="dt-section dt-section--dark" aria-labelledby="dt-process-title">
      <div className="wrap dt-container">
        <SectionHeader
          id="dt-process-title"
          tone="dark"
          eyebrow={t('landing.process.eyebrow')}
          title={t('landing.process.title')}
          sub={t('landing.process.sub')}
        />
        <ol className="dt-steps">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="dt-step">
              <span className="dt-step__num">{String(n).padStart(2, '0')}</span>
              <h3 className="dt-step__title">{t(`landing.process.${n}.title`)}</h3>
              <p className="dt-step__desc">{t(`landing.process.${n}.desc`)}</p>
              <span className="dt-step__time">{t(`landing.process.${n}.time`)}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── AI showcase (video only loads on demand) ──────────────── */
export function AIShowcase() {
  const { t } = useTranslation();
  const [playing, setPlaying] = useState(false);

  return (
    <section className="dt-section" aria-labelledby="dt-ai-title">
      <div className="wrap dt-container dt-ai">
        <div className="dt-ai__copy">
          <SectionHeader id="dt-ai-title" eyebrow={t('landing.ai.eyebrow')} title={t('landing.ai.title')} sub={t('landing.ai.sub')} />
          <ul className="dt-checks">
            {[1, 2, 3].map((n) => (
              <li key={n}>
                <Check size={16} strokeWidth={3} aria-hidden />
                {t(`landing.ai.${n}`)}
              </li>
            ))}
          </ul>
          <Link to="/contact" className="dt-btn dt-btn--primary">
            {t('landing.ai.cta')} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>

        <div className="dt-ai__media">
          {playing ? (
            <video
              className="dt-ai__video"
              src="/dynesis-ai.mp4"
              poster="/images/dynesis-ai-poster.jpg"
              controls
              autoPlay
              playsInline
              aria-label={t('landing.ai.videoLabel')}
            />
          ) : (
            <button type="button" className="dt-ai__poster" onClick={() => setPlaying(true)}>
              <img
                src="/images/dynesis-ai-poster.jpg"
                alt={t('landing.ai.videoLabel')}
                loading="lazy"
                decoding="async"
                width={1280}
                height={720}
              />
              <span className="dt-ai__play">
                <Play size={26} fill="currentColor" aria-hidden />
                <span className="sr-only">{t('landing.ai.play')}</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── Testimonials ──────────────────────────────────────────── */
export function Testimonials({
  heading,
  items
}: {
  heading: string;
  items: Array<{ quote: string; name: string; role: string }>;
}) {
  const { t } = useTranslation();
  if (!items.length) return null;
  return (
    <section className="dt-section dt-section--soft" id="avis" aria-labelledby="dt-testi-title">
      <div className="wrap dt-container">
        <SectionHeader id="dt-testi-title" eyebrow={t('landing.testimonials.eyebrow')} title={heading} />
        <ul className={`dt-testis dt-testis--${Math.min(items.length, 3)}`}>
          {items.map((item, i) => (
            <li key={`${item.name}-${i}`}>
              <figure className="dt-testi">
                <Quote size={28} className="dt-testi__mark" aria-hidden />
                <blockquote className="dt-testi__quote">{item.quote.replace(/^[«"\s]+|[»"\s]+$/g, '')}</blockquote>
                <figcaption className="dt-testi__author">
                  <span className="dt-testi__avatar" aria-hidden>
                    {item.name.charAt(0)}
                  </span>
                  <span>
                    <strong>{item.name}</strong>
                    <small>{item.role}</small>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ── FAQ (native details/summary: accessible, zero JS) ─────── */
export function FAQSection() {
  const { t } = useTranslation();
  return (
    <section className="dt-section" aria-labelledby="dt-faq-title">
      <div className="wrap dt-container dt-faq">
        <div className="dt-faq__intro">
          <SectionHeader id="dt-faq-title" eyebrow={t('landing.faq.eyebrow')} title={t('landing.faq.title')} sub={t('landing.faq.sub')} />
          <Link to="/contact" className="dt-btn dt-btn--outline">
            {t('landing.faq.cta')} <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        {/* Every answer open: nothing to click to read it (taste-skill: no accordion). */}
        <dl className="dt-faq__list">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="dt-faq__item">
              <dt>{t(`landing.faq.${n}.q`)}</dt>
              <dd>{t(`landing.faq.${n}.a`)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ── Final call to action ──────────────────────────────────── */
export function FinalCTA() {
  const { t } = useTranslation();
  return (
    <section className="dt-section dt-section--cta" aria-labelledby="dt-cta-title">
      <div className="wrap dt-container">
        <div className="dt-cta">
          <h2 className="dt-h2" id="dt-cta-title">
            {t('landing.cta.title')}
          </h2>
          <p className="dt-lead">{t('landing.cta.sub')}</p>
          <div className="dt-cta__actions">
            <Link to="/work-with-us" className="dt-btn dt-btn--primary dt-btn--lg">
              {t('landing.cta.primary')} <ArrowRight size={18} aria-hidden />
            </Link>
            <Link to="/contact" className="dt-btn dt-btn--onDark dt-btn--lg">
              {t('landing.cta.secondary')}
            </Link>
          </div>
          <ul className="dt-trust dt-trust--center">
            <li>
              <Check size={15} strokeWidth={3} aria-hidden /> {t('landing.hero.trust1')}
            </li>
            <li>
              <Check size={15} strokeWidth={3} aria-hidden /> {t('landing.hero.trust2')}
            </li>
            <li>
              <Check size={15} strokeWidth={3} aria-hidden /> {t('landing.hero.trust3')}
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
