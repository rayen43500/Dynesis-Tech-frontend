import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, Rocket, Smartphone, Star } from 'lucide-react';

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
import { HERO_PROOFS } from './landing/proofs';
import { PORTFOLIO_PATH, QUOTE_PATH } from '../../shared/constants/routes';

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

  // Hero copy comes from the translations (not the CMS): the same text is pre-rendered into the HTML and
  // shown after hydration, and the main call to action is the header's one, word for word.
  const proofs = [
    { Icon: Rocket, value: HERO_PROOFS.projectsDelivered, label: t('home.hero.proofs.projects') },
    { Icon: Smartphone, value: HERO_PROOFS.appsPublished, label: t('home.hero.proofs.apps') },
    { Icon: Star, value: HERO_PROOFS.clientRating, label: t('home.hero.proofs.rating') }
  ];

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
              <span className="dt-h1__line">{t('home.hero.title.line1')}</span>{' '}
              <span className="dt-h1__line">
                <span className="dt-accent">{t('home.hero.title.accent')}</span>
                {t('home.hero.title.line2')}
              </span>
            </h1>
            <p className="dt-hero__sub">{t('home.hero.subheading')}</p>

            <div className="dt-hero__actions">
              <Link to={QUOTE_PATH} className="dt-btn dt-btn--primary dt-btn--lg">
                {t('landing.nav.cta')} <ArrowRight size={18} aria-hidden />
              </Link>
              <Link to={PORTFOLIO_PATH} className="dt-btn dt-btn--outline dt-btn--lg">
                {t('home.cta.portfolio')}
              </Link>
            </div>
            <p className="dt-hero__reassurance">{t('home.hero.reassurance')}</p>

            {/* TODO(Dynesis): the values live in ./landing/proofs.ts — replace the placeholders with real figures. */}
            <ul className="dt-hero__proofs" aria-label={t('home.hero.proofs.aria')}>
              {proofs.map(({ Icon, value, label }) => (
                <li key={label}>
                  <Icon size={20} strokeWidth={1.8} aria-hidden />
                  <span>
                    <strong>{value}</strong> {label}
                  </span>
                </li>
              ))}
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

/** Price shown as "on quote" (« Sur devis »): the card then gives an indicative starting price. */
function isQuotePrice(price?: string) {
  return /devis|quote/i.test(price || '');
}

/**
 * TODO(Dynesis): indicative starting price of the "Application sur mesure" offer (e.g. '8 000 €').
 * Used when the plan from the API has no `startingFrom` field of its own.
 */
const CUSTOM_PLAN_STARTING_FROM = 'X €';

function ServiceCard({ plan, headingLevel }: { plan: PricingPlan; headingLevel: 'h2' | 'h3' }) {
  const { t } = useTranslation();
  const HeadingTag = headingLevel;
  const isRecommended = plan.highlighted || !!plan.badgeLabel;
  const badgeText = plan.badgeLabel || t('landing.offers.recommended');
  const priceNote = plan.priceNote ?? '';
  const startingFrom = plan.startingFrom || (isQuotePrice(plan.price) ? CUSTOM_PLAN_STARTING_FROM : '');

  return (
    <article className={`tech-svc-card${isRecommended ? ' tech-svc-card--recommended' : ''}`}>
      {isRecommended ? <div className="tech-svc-card__badge">{badgeText}</div> : null}

      <div className="tech-svc-card__top">
        <HeadingTag className="tech-svc-card__title">{plan.name}</HeadingTag>
      </div>

      <p className="tech-svc-card__desc">{plan.description}</p>

      <div className="tech-svc-card__pricing">
        <span className="tech-svc-card__amount">{plan.price}</span>
        {priceNote ? <span className="tech-svc-card__unit">{priceNote}</span> : null}
        {startingFrom ? (
          <span className="tech-svc-card__from">
            {t('landing.offers.startingFrom')} <strong>{startingFrom}</strong>
          </span>
        ) : null}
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
        to={plan.category === 'custom' ? QUOTE_PATH : plan.ctaHref || '/contact'}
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
              <ServiceCard key={plan._id || index} plan={plan} headingLevel={showHeader ? 'h3' : 'h2'} />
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
