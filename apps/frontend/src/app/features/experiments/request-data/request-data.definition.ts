import { ExperimentDefinition } from '../experiment.model';

export const REQUEST_DATA_DEFINITION = {
  id: 'request-data',
  group: 'network',
  status: 'in-use',
  lastVerified: '2026-12-07',
  runsOn: ['lab'],
  disclosure: {
    storesInBrowser: false,
    storesOnServer: false,
    leavesLabDomain: false,
  },
  sources: [
    {
      id: 'analytics-regional-data',
      title: 'Regional data collection',
      publisher: 'Google Analytics Help',
      url: 'https://support.google.com/analytics/answer/11598602',
      accessedOn: '2026-12-07',
    },
    {
      id: 'chrome-user-agent-reduction',
      title: 'What is User-Agent reduction?',
      publisher: 'Google Privacy Sandbox',
      url: 'https://privacysandbox.google.com/protections/user-agent',
      accessedOn: '2026-12-07',
    },
  ],
  verifiedBrowsers: [],
} satisfies ExperimentDefinition;
