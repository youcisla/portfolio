export type Variant = 'reference' | 'restrained';

// Query-only switch used by audit/harness.mjs to measure both variants under one build.
export const variant: Variant =
  typeof window === 'undefined'
    ? 'reference'
    : new URLSearchParams(window.location.search).get('variant') === 'restrained'
      ? 'restrained'
      : 'reference';
