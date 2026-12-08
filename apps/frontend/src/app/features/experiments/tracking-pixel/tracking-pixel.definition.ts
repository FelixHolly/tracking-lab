import { ExperimentDefinition } from '../experiment.model';

export const TRACKING_PIXEL_DEFINITION = {
  id: 'tracking-pixel',
  group: 'cross-site',
  status: 'in-use',
  lastVerified: '2026-12-08',
  runsOn: ['lab', 'tracker'],
  disclosure: {
    storesInBrowser: true,
    storesOnServer: true,
    leavesLabDomain: true,
  },
  sources: [
    {
      id: 'meta-pixel',
      title: 'Meta Pixel',
      publisher: 'Meta for Developers',
      url: 'https://developers.facebook.com/docs/meta-pixel',
      accessedOn: '2026-12-08',
    },
    {
      id: 'almanac-2024-privacy',
      title: 'Privacy, Web Almanac 2024',
      publisher: 'Vekaria, Standaert, Ostapenko and others, HTTP Archive',
      url: 'https://almanac.httparchive.org/en/2024/privacy',
      publishedOn: '2024-12-03',
      accessedOn: '2026-12-08',
    },
    {
      id: 'englehardt-2018',
      title:
        'I never signed up for this! Privacy implications of email tracking',
      publisher:
        'Englehardt, Han and Narayanan, Proceedings on Privacy Enhancing Technologies 2018',
      url: 'https://petsymposium.org/popets/2018/popets-2018-0006.php',
      accessedOn: '2026-12-08',
    },
    {
      id: 'chrome-referrer-default',
      title:
        'A new default Referrer-Policy for Chrome: strict-origin-when-cross-origin',
      publisher: 'Maud Nalpas, Chrome for Developers',
      url: 'https://developer.chrome.com/blog/referrer-policy-new-chrome-default',
      accessedOn: '2026-12-08',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
