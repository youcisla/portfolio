export type Variant = 'reference' | 'restrained';

// The measured lighter field is the default; the other candidate remains available for audits.
export const variant: Variant =
  typeof window === 'undefined'
    ? 'restrained'
    : new URLSearchParams(window.location.search).get('variant') === 'reference'
      ? 'reference'
      : 'restrained';
