const LOCALES = ['en', 'de'] as const;

const PATHS = [
  '/',
  '/lab',
  '/lab/etag',
  '/lab/request-data',
  '/dossier',
  '/nope',
] as const;

/** Every page of the site. A new page is added here and is then covered by the privacy and accessibility suites. */
export const PAGES: readonly string[] = LOCALES.flatMap((locale) =>
  PATHS.map((path) => `/${locale}${path}`),
);
