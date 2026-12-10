/**
 * Figures shown as proof in the home hero (and reused in the figures band below it).
 *
 * TODO(Dynesis): replace the placeholder values with your real, verifiable figures before going live.
 *   - projectsDelivered: number of projects delivered (e.g. '+100')
 *   - appsPublished:     number of apps published on the App Store / Google Play (e.g. '12')
 *   - clientRating:      average client rating out of 5 (e.g. '4,9/5' in French, '4.9/5' in English)
 * Labels are translated in src/locales/{fr,en}.json under `home.hero.proofs.*`.
 */
export const HERO_PROOFS = {
  /** TODO(Dynesis): real number of projects delivered. */
  projectsDelivered: '+100',
  /** TODO(Dynesis): real number of apps published. */
  appsPublished: 'X',
  /** TODO(Dynesis): real average client rating, e.g. '4,9/5'. */
  clientRating: 'X/5'
} as const;

/**
 * Optional real screenshot of a client project shown in the hero laptop instead of the illustrative
 * dashboard. TODO(Dynesis): add a WebP capture (1600×1000, under 150 kB) to /public/images/hero/ and
 * fill `src` and both `alt` texts; leave `src` empty to keep the illustration.
 */
export const HERO_SHOWCASE: { src: string; width: number; height: number; alt: { fr: string; en: string } } = {
  src: '',
  width: 1600,
  height: 1000,
  alt: {
    fr: '', // TODO(Dynesis): ex. « Tableau de bord de l’application X développée pour le client Y »
    en: '' // TODO(Dynesis): e.g. "Dashboard of the X app built for client Y"
  }
};
