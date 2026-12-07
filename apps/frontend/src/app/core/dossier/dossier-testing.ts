import { DossierEntry } from './dossier.model';

export const REQUEST_ENTRY: DossierEntry = {
  techniqueId: 'request-data',
  step: 1,
  ranAt: '2026-12-07T10:00:00.000Z',
  outcome: 'exposed',
  facts: [
    { category: 'location', key: 'ip-address', value: '203.0.113.7' },
    { category: 'location', key: 'ip-location', value: 'Hamburg, DE' },
    { category: 'device', key: 'browser', value: 'Firefox' },
  ],
  state: {},
};

export const ETAG_ENTRY: DossierEntry = {
  techniqueId: 'etag',
  step: 6,
  ranAt: '2026-12-07T10:05:00.000Z',
  outcome: 'exposed',
  facts: [
    { category: 'identifier', key: 'cache-identifier', value: 'k3f9...' },
  ],
  state: { token: 'k3f9Qw2LxT0aBc8dEfGhIj' },
};

export function seedDossier(...entries: DossierEntry[]): void {
  sessionStorage.setItem('dossier', JSON.stringify(entries));
}
