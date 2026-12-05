import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays, Check, Code2, Layers, ShieldCheck } from 'lucide-react';

const HERO_FEATURE_ICONS = [Layers, Code2, ShieldCheck];

import { useHomePageContent } from '../../shared/hooks/useSiteContent';
import { usePublicPricingPlans, type PricingPlan } from '../pricing/pricingHooks';
import { DynamicCustomSections } from '../../shared/ui/content/DynamicCustomSections';
import { FeaturedNewsBlog } from '../blog/FeaturedNewsBlog';
import {
  AIShowcase,
  FAQSection,
  FinalCTA,
  HeroVisual,
  ProcessSection,
  SectionHeader,
  ServicesGrid,
  StatsBand,
  TechStrip,
  Testimonials,
  WhySection
} from './landing/HomeSections';

import './andela-home.css';
import './home-services.css';
import './landing/landing.css';

function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(url) || url.includes('/video/upload/');
}

const DEFAULT_PLANS: PricingPlan[] = [
  {
    _id: 'default-plan-1',
    category: 'vitrine',
    name: 'Site Vitrine & Expérience Digitale',
    description: 'Une présence en ligne d’exception pour valoriser votre marque avec élégance, rapidité et fluidité sur tous les écrans.',
    price: '990€',
    priceNote: '/projet',
    features: [
      { label: 'Design sur mesure, immersif et responsive', included: true },
      { label: "Jusqu'à 8 pages optimisées pour la conversion", included: true },
      { label: 'Formulaire interactif & capture de leads qualifiés', included: true },
      { label: 'Optimisation SEO technique & performance Lighthouse', included: true },
      { label: '3 mois de support dédié & maintenance préventive', included: true }
    ],
    highlighted: false,
    badgeLabel: '',
    ctaLabel: 'DÉMARRER MON PROJET',
    ctaHref: '/contact',
    ctaType: 'contact',
    visible: true,
    order: 1
  },
  {
    _id: 'default-plan-2',
    category: 'blockchain',
    name: 'Blockchain & Protocoles Web3',
    description: 'L’excellence décentralisée : smart contracts sécurisés, protocoles audités et intégrations Web3 de pointe.',
    price: '2 900€',
    priceNote: '/projet',
    highlighted: true,
    badgeLabel: 'RECOMMANDÉ',
    features: [
      { label: 'Smart contracts Solidity audités & optimisés', included: true },
      { label: 'Intégration multi-chaînes (Ethereum, Polygon, L2)', included: true },
      { label: 'Tableau de bord décentralisé & flux en direct', included: true },
      { label: 'Authentification Web3 & connexion de portefeuilles', included: true },
      { label: 'Audit de sécurité approfondi & zéro vulnérabilité', included: true }
    ],
    ctaLabel: 'DISCUTER DE MON PROJET',
    ctaHref: '/contact',
    ctaType: 'contact',
    visible: true,
    order: 2
  },
  {
    _id: 'default-plan-3',
    category: 'custom',
    name: 'Application Sur Mesure & SaaS',
    description: 'Plateformes SaaS d’envergure, applications mobiles natives et architectures distribuées pour concrétiser votre vision.',
    price: 'Sur devis',
    priceNote: '',
    highlighted: false,
    badgeLabel: '',
    features: [
      { label: 'Architecture cloud modulaire & ultra-évolutive', included: true },
      { label: 'Applications web & mobiles haute performance', included: true },
      { label: 'APIs RESTful & GraphQL à haute disponibilité', included: true },
      { label: 'Intégration d’agents IA & automatisation métier', included: true },
      { label: 'Garantie SLA personnalisée & accompagnement continu', included: true }
    ],
    ctaLabel: 'OBTENIR UN DEVIS',
    ctaHref: '/work-with-us',
    ctaType: 'quote',
    visible: true,
    order: 3
  }
];

export function AndelaHomePage() {
  const content = useHomePageContent();
  const { t } = useTranslation();

  const heroBgVideo = content.heroBackgroundVideo || (isVideoUrl(content.heroBackgroundImage) ? content.heroBackgroundImage : '');
  const heroBgImage = isVideoUrl(content.heroBackgroundImage) ? '' : content.heroBackgroundImage;

  // Highlight the last word of the headline in brand blue (e.g. « croissance. »).
  const headWords = (content.headline2 || '').trim().split(/\s+/);
  const headLast = headWords.pop() || '';
  const headLead = headWords.join(' ');

  const testimonials = (content.testimonials || [])
    .filter((item) => item.quote.trim() && item.name.trim())
    .slice(0, 3);

  return (
    <>
      {/* HERO */}
      <section className="dt-hero hero" data-enter aria-labelledby="dt-hero-title">
        {heroBgVideo ? (
          <div className="dt-hero__media" aria-hidden="true">
            <video src={heroBgVideo} poster={heroBgImage || undefined} autoPlay loop muted playsInline preload="metadata" />
          </div>
        ) : heroBgImage ? (
          <div className="dt-hero__media" aria-hidden="true">
            <img src={heroBgImage} alt="" decoding="async" />
          </div>
        ) : null}
        <div className="dt-hero__bg" aria-hidden="true" />

        <div className="wrap dt-container dt-hero__grid">
          <div className="dt-hero__copy">
            <h1 className="dt-h1" id="dt-hero-title">
              <span className="dt-h1__line">{content.headline1}</span>
              {headLead ? <span className="dt-h1__line">{headLead}</span> : null}
              <span className="dt-accent">{headLast}</span>
            </h1>
            <p className="dt-hero__sub">{content.subheading}</p>

            <div className="dt-hero__actions">
              <Link to={content.button1Href || '/contact'} className="dt-btn dt-btn--primary dt-btn--lg">
                {content.button1} <ArrowRight size={18} aria-hidden />
              </Link>
              <Link to={content.button2Href || '/contact'} className="dt-btn dt-btn--outline dt-btn--lg">
                <CalendarDays size={18} aria-hidden className="dt-btn__lead" /> {content.button2}
              </Link>
            </div>

            <ul className="dt-hero__features" aria-label={t('home.hero.featuresAria')}>
              {content.features.filter(Boolean).map((feature, i) => {
                const Icon = HERO_FEATURE_ICONS[i % HERO_FEATURE_ICONS.length];
                return (
                  <li key={feature}>
                    <Icon size={22} strokeWidth={1.8} aria-hidden />
                    <span>{feature}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          <HeroVisual />
        </div>

        {/* The client's header mockup: copy + laptop, the logo row and the figures band as one hero. */}
        <TechStrip />
        <StatsBand />
      </section>

      <ServicesGrid />
      <WhySection />
      <ProcessSection />
      <AIShowcase />

      <HomePricingSection />

      <Testimonials heading={content.testimonialsHeading} items={testimonials} />

      <FAQSection />

      <section className="dt-section dt-section--blog" aria-labelledby="dt-blog-title">
        <div className="wrap dt-container">
          <div className="dt-split-head">
            <SectionHeader id="dt-blog-title" eyebrow={t('landing.blog.eyebrow')} title={t('landing.blog.title')} />
            <Link to="/blog" className="dt-link-arrow">
              {t('landing.blog.all')} <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
        </div>
        <FeaturedNewsBlog showSectionHeader={false} className="dt-blog-embed" />
      </section>

      <DynamicCustomSections />

      <FinalCTA />
    </>
  );
}

function ServiceCard({ plan, index }: { plan: PricingPlan; index: number }) {
  const { t } = useTranslation();
  const isRecommended = plan.highlighted || !!plan.badgeLabel;
  const badgeText = plan.badgeLabel || t('landing.offers.recommended');
  const priceNote = plan.priceNote ?? '';

  return (
    <article className={`tech-svc-card${isRecommended ? ' tech-svc-card--recommended' : ''}`}>
      {isRecommended ? <div className="tech-svc-card__badge">{badgeText}</div> : null}

      <div className="tech-svc-card__top">
        <h3 className="tech-svc-card__title">{plan.name}</h3>
        <span className="tech-svc-card__index">{String(index + 1).padStart(2, '0')}</span>
      </div>

      <p className="tech-svc-card__desc">{plan.description}</p>

      <div className="tech-svc-card__pricing">
        <span className="tech-svc-card__amount">{plan.price}</span>
        {priceNote ? <span className="tech-svc-card__unit">{priceNote}</span> : null}
      </div>

      <ul className="tech-svc-card__features">
        {plan.features
          .filter((f) => f.included)
          .map((feat, i) => (
            <li key={i} className="tech-svc-card__feature-item">
              <span className="tech-svc-card__check" aria-hidden>
                <Check size={14} strokeWidth={3} />
              </span>
              <span>{feat.label}</span>
            </li>
          ))}
      </ul>

      <Link
        to={plan.category === 'custom' ? '/work-with-us' : plan.ctaHref || '/contact'}
        id={`home-svc-cta-${plan._id}`}
        className="tech-svc-card__cta"
      >
        <span>{plan.ctaLabel || t('home.services.ctaFallback')}</span>
        <ArrowRight size={16} aria-hidden className="tech-svc-card__cta-arrow" />
      </Link>
    </article>
  );
}

export function HomePricingSection({ showHeader = true }: { showHeader?: boolean }) {
  const { t } = useTranslation();
  const content = useHomePageContent();
  const { data: apiPlans } = usePublicPricingPlans();

  const plans = apiPlans && apiPlans.length > 0 ? apiPlans : DEFAULT_PLANS;
  const servicesBgVideo = content.servicesBackgroundVideo || (isVideoUrl(content.servicesBackgroundImage) ? content.servicesBackgroundImage : '');
  const servicesBgImage = isVideoUrl(content.servicesBackgroundImage) ? '' : content.servicesBackgroundImage;

  return (
    <section
      className={`tech-services${showHeader ? '' : ' tech-services--embedded'}${servicesBgVideo || servicesBgImage ? ' tech-services--has-custom-bg' : ''}`}
      style={servicesBgImage && !servicesBgVideo ? { backgroundImage: `url("${servicesBgImage}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      id="offres"
      aria-label={t('home.services.label')}
    >
      {servicesBgVideo ? (
        <div className="tech-section__bg-video-wrap" aria-hidden="true">
          <video className="tech-section__bg-video" src={servicesBgVideo} poster={servicesBgImage || undefined} autoPlay loop muted playsInline preload="metadata" />
          <div className="tech-section__bg-video-overlay" />
        </div>
      ) : null}
      <div className="wrap tech-services__container">
        {showHeader ? (
          <header className="tech-services__header">
            <span className="tech-section-eyebrow">{t('landing.offers.eyebrow')}</span>
            <h2 className="tech-section-title">{t('home.services.headline')}</h2>
            <p className="tech-section-sub">{t('home.services.sub')}</p>
          </header>
        ) : null}

        <div className="tech-services__grid">
          {plans
            .filter((p) => p.visible !== false)
            .map((plan, index) => (
              <ServiceCard key={plan._id || index} plan={plan} index={index} />
            ))}
        </div>

        <div className="tech-services__banner">
          <div className="tech-services__banner-text">
            <h3 className="tech-services__banner-title">{t('home.services.bannerTitle')}</h3>
            <p className="tech-services__banner-desc">{t('home.services.bannerSub')}</p>
          </div>
          <Link to="/work-with-us" id="home-svc-custom-cta" className="tech-services__banner-btn">
            {t('home.services.bannerCta')} <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
