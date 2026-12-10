/**
 * The Dynesis Tech logo, served from /public/images/logo (never from Cloudinary or the CMS).
 * Built from the client's own logo artwork: the TD mark with "DYNESISTECH / SOFTWARE ENGINEERING"
 * set beside it, on a transparent ground.
 */
export const BRAND_LOGO = {
  /** Horizontal logo for light grounds (nav, footer, auth pages). */
  src: '/images/logo/dynesis-tech-logo.webp',
  /**
   * The horizontal logo without the small "SOFTWARE ENGINEERING" line, for narrow screens (< 1024px),
   * where that line would be too small to read. Same intrinsic size as `src`.
   */
  srcCompact: '/images/logo/dynesis-tech-logo-compact.webp',
  /** Same logo for dark grounds: the T and "DYNESIS" in white. */
  srcOnDark: '/images/logo/dynesis-tech-logo-light.webp',
  /** The TD mark alone and the word block alone, for dark grounds (brand intro). */
  markOnDark: '/images/logo/dynesis-tech-mark-light.webp',
  wordmarkOnDark: '/images/logo/dynesis-tech-wordmark-light.webp',
  /** Intrinsic size of the horizontal files, so the browser reserves the space (no layout shift). */
  width: 1011,
  height: 180,
  alt: 'Dynesis Tech'
} as const;
