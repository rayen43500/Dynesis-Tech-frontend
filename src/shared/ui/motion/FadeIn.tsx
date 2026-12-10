import React from 'react';

/**
 * Fades its content in (opacity + 6px rise). Plain CSS (see `.dt-fade-in` in src/styles/index.css):
 * no animation library in the bundle every page downloads, and nothing moves under reduced motion.
 */
export function FadeIn({
  children,
  delay = 0,
  duration = 0.25,
  className,
  style,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  delay?: number;
  duration?: number;
}) {
  return (
    <div
      className={['dt-fade-in', className].filter(Boolean).join(' ')}
      style={{ ['--dt-fade-delay' as string]: `${delay}s`, ['--dt-fade-duration' as string]: `${duration}s`, ...style }}
      {...props}
    >
      {children}
    </div>
  );
}
