import { ExperimentDefinition } from '../experiment.model';

export const CANVAS_FINGERPRINT_DEFINITION = {
  id: 'canvas-fingerprint',
  group: 'fingerprinting',
  status: 'in-use',
  lastVerified: '2026-12-09',
  runsOn: ['lab'],
  disclosure: {
    storesInBrowser: false,
    storesOnServer: true,
    leavesLabDomain: false,
  },
  sources: [
    {
      id: 'mowery-2012',
      title: 'Pixel Perfect: Fingerprinting Canvas in HTML5',
      publisher: 'Keaton Mowery and Hovav Shacham, W2SP 2012',
      url: 'https://hovav.net/ucsd/papers/ms12.html',
      accessedOn: '2026-12-09',
    },
    {
      id: 'acar-2014',
      title:
        'The Web Never Forgets: Persistent Tracking Mechanisms in the Wild',
      publisher:
        'Acar, Eubank, Englehardt, Juarez, Narayanan and Diaz, ACM CCS 2014',
      url: 'https://www.esat.kuleuven.be/cosic/publications/article-2457.pdf',
      accessedOn: '2026-12-09',
    },
    {
      id: 'englehardt-2016',
      title: 'Online tracking: A 1-million-site measurement and analysis',
      publisher: 'Steven Englehardt and Arvind Narayanan, Princeton University',
      url: 'https://webtransparency.cs.princeton.edu/webcensus/',
      accessedOn: '2026-12-09',
    },
    {
      id: 'almanac-2024-privacy',
      title: 'Privacy, Web Almanac 2024',
      publisher: 'Vekaria, Standaert, Ostapenko and others, HTTP Archive',
      url: 'https://almanac.httparchive.org/en/2024/privacy',
      publishedOn: '2024-12-03',
      accessedOn: '2026-12-09',
    },
    {
      id: 'brave-2020',
      title: 'Fingerprinting defenses 2.0',
      publisher: 'Brave',
      url: 'https://brave.com/privacy-updates/4-fingerprinting-defenses-2.0/',
      publishedOn: '2020-05-18',
      accessedOn: '2026-12-09',
    },
    {
      id: 'webkit-private-browsing',
      title: 'Private Browsing 2.0',
      publisher: 'Wilander, Wolfe, Finkel, Hsieh and Holleman, WebKit',
      url: 'https://webkit.org/blog/15697/private-browsing-2-0/',
      publishedOn: '2024-07-16',
      accessedOn: '2026-12-09',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
