import React, { Suspense, lazy, type ComponentType } from 'react';

import { LoadingState } from '../../shared/ui/feedback/LoadingState';

/**
 * Dashboards (admin, client, developer, project manager) load on demand: their code stays out of the
 * bundle every public page downloads. `lazyNamed` lazy-loads a named export.
 */
export function lazyNamed<M, K extends keyof M>(load: () => Promise<M>, name: K) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return lazy(async () => ({ default: (await load())[name] as unknown as ComponentType<any> }));
}

/** Suspense boundary for a lazily loaded route element. */
export function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingState />}>{children}</Suspense>;
}
