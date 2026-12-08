import { ExperimentDefinition } from '../experiment.model';

export const LINK_DECORATION_DEFINITION = {
  id: 'link-decoration',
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
      id: 'webkit-itp-2-2',
      title: 'Intelligent Tracking Prevention 2.2',
      publisher: 'John Wilander, WebKit',
      url: 'https://webkit.org/blog/8828/intelligent-tracking-prevention-2-2/',
      publishedOn: '2019-04-24',
      accessedOn: '2026-12-08',
    },
    {
      id: 'firefox-102',
      title: 'Firefox 102.0 release notes',
      publisher: 'Mozilla',
      url: 'https://www.firefox.com/en-US/firefox/102.0/releasenotes/',
      publishedOn: '2022-06-28',
      accessedOn: '2026-12-08',
    },
    {
      id: 'webkit-private-browsing-2',
      title: 'Private Browsing 2.0',
      publisher: 'Wilander, Wolfe, Finkel, Hsieh and Holleman, WebKit',
      url: 'https://webkit.org/blog/15697/private-browsing-2-0/',
      publishedOn: '2024-07-16',
      accessedOn: '2026-12-08',
    },
    {
      id: 'uid-smuggling-2022',
      title: 'Measuring UID Smuggling in the Wild',
      publisher:
        'Randall, Snyder, Ukani, Snoeren, Voelker, Savage and Schulman, ACM Internet Measurement Conference 2022',
      url: 'https://www.sysnet.ucsd.edu/~voelker/pubs/uid-smuggle-imc22.pdf',
      publishedOn: '2022-10-25',
      accessedOn: '2026-12-08',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
