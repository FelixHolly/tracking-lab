import { ExperimentDefinition } from '../experiment.model';

export const THIRD_PARTY_COOKIE_DEFINITION = {
  id: 'third-party-cookie',
  group: 'cross-site',
  status: 'in-use',
  lastVerified: '2026-12-08',
  runsOn: ['lab', 'news', 'shop', 'tracker'],
  disclosure: {
    storesInBrowser: true,
    storesOnServer: true,
    leavesLabDomain: true,
  },
  sources: [
    {
      id: 'webkit-full-blocking',
      title: 'Full Third-Party Cookie Blocking and More',
      publisher: 'John Wilander, WebKit',
      url: 'https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/',
      publishedOn: '2020-03-24',
      accessedOn: '2026-12-08',
    },
    {
      id: 'mozilla-total-cookie-protection',
      title:
        'Firefox rolls out Total Cookie Protection by default to more users worldwide',
      publisher: 'Mozilla',
      url: 'https://blog.mozilla.org/en/products/firefox/firefox-rolls-out-total-cookie-protection-by-default-to-all-users-worldwide/',
      publishedOn: '2022-06-14',
      accessedOn: '2026-12-08',
    },
    {
      id: 'chrome-cookie-choice',
      title:
        'Next steps for Privacy Sandbox and tracking protections in Chrome',
      publisher: 'Anthony Chavez, Google Privacy Sandbox',
      url: 'https://privacysandbox.google.com/blog/privacy-sandbox-next-steps',
      publishedOn: '2025-04-22',
      accessedOn: '2026-12-08',
    },
    {
      id: 'almanac-2024-cookies',
      title: 'Cookies, Web Almanac 2024',
      publisher: 'Beugin, Dutton and Dimova, HTTP Archive',
      url: 'https://almanac.httparchive.org/en/2024/cookies',
      publishedOn: '2024-11-11',
      accessedOn: '2026-12-08',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
