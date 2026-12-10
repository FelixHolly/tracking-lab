const LOCALES = ['en', 'de'] as const;

const PATHS = [
  '/',
  '/lab',
  '/lab/etag',
  '/lab/cookie-respawning',
  '/lab/canvas-fingerprint',
  '/lab/first-party-storage',
  '/lab/tracking-pixel',
  '/lab/third-party-cookie',
  '/lab/link-decoration',
  '/lab/request-data',
  '/dossier',
  '/about',
  '/privacy',
  '/nope',
] as const;

// A page added here is covered by the privacy and the accessibility suite from then on.
export const PAGES: readonly string[] = LOCALES.flatMap((locale) =>
  PATHS.map((path) => `/${locale}${path}`),
);
