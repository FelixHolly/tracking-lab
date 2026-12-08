import { ExperimentDefinition } from '../experiment.model';

export const FIRST_PARTY_STORAGE_DEFINITION = {
  id: 'first-party-storage',
  group: 'stored-identifiers',
  status: 'in-use',
  lastVerified: '2026-12-08',
  runsOn: ['lab'],
  disclosure: {
    storesInBrowser: true,
    storesOnServer: true,
    leavesLabDomain: false,
  },
  sources: [
    {
      id: 'mdn-cookies',
      title: 'Using HTTP cookies',
      publisher: 'MDN Web Docs',
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies',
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
    {
      id: 'webkit-itp-2-1',
      title: 'Intelligent Tracking Prevention 2.1',
      publisher: 'John Wilander, WebKit',
      url: 'https://webkit.org/blog/8613/intelligent-tracking-prevention-2-1/',
      publishedOn: '2019-02-21',
      accessedOn: '2026-12-08',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
