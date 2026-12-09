import { DossierEntry, parseDossier, parseHeldRuns } from './dossier.model';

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

  it('keeps the facts of the last two steps', () => {
    const entry: DossierEntry = {
      ...etag,
      techniqueId: 'canvas-fingerprint',
      facts: [
        { category: 'identifier', key: 'respawned-identifier', value: 'ab..' },
        { category: 'defence', key: 'all-copies-removed', value: '' },
        { category: 'defence', key: 'copies-refused', value: '' },
        { category: 'identifier', key: 'canvas-picture', value: '3fa9...' },
        { category: 'defence', key: 'canvas-noise', value: '' },
        { category: 'defence', key: 'canvas-read-blocked', value: '' },
      ],
    };
    expect(parseDossier(JSON.stringify([entry]))).toEqual([entry]);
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

describe('parseHeldRuns', () => {
  it('keeps the run of a known technique', () => {
    const raw = '{"third-party-cookie":{"run":"k3f9Qw2LxT0aBc8dEfGhIj"}}';
    expect(parseHeldRuns(raw)).toEqual({
      'third-party-cookie': { run: 'k3f9Qw2LxT0aBc8dEfGhIj' },
    });
  });

  it.each([
    null,
    'not json',
    '[]',
    '"text"',
    '{"no-such-technique":{"run":"x"}}',
    '{"etag":"x"}',
    '{"etag":{"run":1}}',
    '{"etag":["x"]}',
  ])('drops %s', (raw) => {
    expect(parseHeldRuns(raw)).toEqual({});
  });
});
