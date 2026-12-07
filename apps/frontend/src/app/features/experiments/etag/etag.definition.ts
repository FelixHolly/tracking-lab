import { ExperimentDefinition } from '../experiment.model';

export const ETAG_DEFINITION = {
  id: 'etag',
  group: 'stored-identifiers',
  status: 'mitigated',
  lastVerified: '2026-12-07',
  runsOn: ['lab'],
  disclosure: {
    storesInBrowser: true,
    storesOnServer: true,
    leavesLabDomain: false,
  },
  sources: [
    {
      id: 'ayenson-2011',
      title: 'Flash Cookies and Privacy II: Now with HTML5 and ETag Respawning',
      publisher: 'Ayenson, Wambach, Soltani, Good and Hoofnagle, SSRN',
      url: 'https://papers.ssrn.com/abstract=1898390',
      publishedOn: '2011-07-29',
      accessedOn: '2026-12-07',
    },
    {
      id: 'chrome-cache-partitioning',
      title: 'Gaining security and privacy by partitioning the cache',
      publisher: 'Chrome for Developers',
      url: 'https://developer.chrome.com/blog/http-cache-partitioning',
      publishedOn: '2020-10-06',
      accessedOn: '2026-12-07',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
