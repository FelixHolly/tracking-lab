import { ExperimentDefinition } from '../experiment.model';

export const COOKIE_RESPAWNING_DEFINITION = {
  id: 'cookie-respawning',
  group: 'stored-identifiers',
  status: 'in-use',
  lastVerified: '2026-12-09',
  runsOn: ['lab'],
  disclosure: {
    storesInBrowser: true,
    storesOnServer: false,
    leavesLabDomain: false,
  },
  sources: [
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
      id: 'fouad-2022',
      title:
        'My Cookie is a phoenix: detection, measurement, and lawfulness of cookie respawning with browser fingerprinting',
      publisher:
        'Fouad, Santos, Legout and Bielova, Proceedings on Privacy Enhancing Technologies 2022 (3)',
      url: 'https://petsymposium.org/popets/2022/popets-2022-0063.php',
      accessedOn: '2026-12-09',
    },
    {
      id: 'webkit-storage-cap',
      title: 'Full Third-Party Cookie Blocking and More',
      publisher: 'John Wilander, WebKit',
      url: 'https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/',
      publishedOn: '2020-03-24',
      accessedOn: '2026-12-09',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
