import { DossierEntry, parseDossier } from './dossier.model';

const etag: DossierEntry = {
  techniqueId: 'etag',
  step: 6,
  ranAt: '2026-12-07T10:00:00.000Z',
  outcome: 'exposed',
  facts: [
    { category: 'identifier', key: 'cache-identifier', value: 'k3f9...' },
  ],
  state: { token: 'k3f9aaaaaaaaaaaaaaaaaa' },
};

describe('parseDossier', () => {
  it('parses a valid dossier', () => {
    expect(parseDossier(JSON.stringify([etag]))).toEqual([etag]);
  });

  it('returns empty for null, garbage and non-arrays', () => {
    for (const raw of [null, '{', '{"a":1}', '42', '"text"', 'null']) {
      expect(parseDossier(raw)).toEqual([]);
    }
  });

  it('drops entries it cannot read', () => {
    const raw = JSON.stringify([
      etag,
      { ...etag, techniqueId: 'nope' },
      { ...etag, ranAt: 'yesterday' },
      { ...etag, facts: 'x' },
      {
        ...etag,
        facts: [{ category: 'identifier', key: 'unknown-key', value: 'v' }],
      },
      { ...etag, outcome: 'won' },
      { ...etag, state: { token: 5 } },
      { ...etag, step: '6' },
      null,
      'text',
    ]);
    expect(parseDossier(raw)).toEqual([etag]);
  });
});
