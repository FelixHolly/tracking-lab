import { CollectorContext } from '../experiment.model';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectEtag } from './etag.collector';

const A = 'AAAAAAAAAAAAAAAAAAAAAA';
const B = 'BBBBBBBBBBBBBBBBBBBBBB';

const token = (value: string): ScriptedReply => ({
  status: 200,
  body: { token: value },
});
const sighting = (visits: number, revalidated: boolean): ScriptedReply => ({
  status: 200,
  body: { visits, revalidated },
});

function run(
  replies: readonly ScriptedReply[],
  overrides: Partial<CollectorContext> = {},
) {
  const scripted = scriptedFetch(replies);
  const context: CollectorContext = {
    fetch: scripted.fetch,
    state: {},
    signal: new AbortController().signal,
    ...overrides,
  };
  return { result: collectEtag(context), calls: scripted.calls };
}

describe('collectEtag', () => {
  it('stores the file, then revalidates it on a first run', async () => {
    const { result, calls } = run([
      token(A),
      sighting(1, false),
      token(A),
      sighting(2, true),
    ]);
    expect(await result).toEqual({
      outcome: { kind: 'exposed', reason: 'recognised' },
      readout: { token: A, visits: 2, revalidated: true },
      facts: [
        { category: 'identifier', key: 'cache-identifier', value: 'AAAA...' },
      ],
      state: { token: A },
    });
    expect(calls).toHaveLength(4);
  });

  it('makes one revalidation on a later run', async () => {
    const { result, calls } = run([token(A), sighting(5, true)]);
    const outcome = await result;
    expect(outcome.outcome).toEqual({ kind: 'exposed', reason: 'recognised' });
    expect(outcome.readout?.visits).toBe(5);
    expect(calls).toHaveLength(2);
  });

  it('reports a browser that does not reuse its copy as protected', async () => {
    const { result } = run([token(A), sighting(1, false), token(B)]);
    expect(await result).toEqual({
      outcome: { kind: 'protected', reason: 'cache-not-reused' },
      readout: { token: B, visits: 1, revalidated: false },
      facts: [{ category: 'defence', key: 'cache-not-reused', value: '' }],
      state: { token: B },
    });
  });

  it('revalidates the resource and bypasses the cache for sightings', async () => {
    const { result, calls } = run([token(A), sighting(3, true)]);
    await result;
    expect(calls).toEqual([
      {
        url: '/api/experiments/etag/resource',
        method: 'GET',
        cache: 'no-cache',
      },
      {
        url: `/api/experiments/etag/sightings?token=${A}`,
        method: 'GET',
        cache: 'no-store',
      },
    ]);
  });

  const failed = {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: { token: 'earlier' },
  };

  it.each([
    ['a server error', [{ status: 503 }]],
    ['a rate limit', [{ status: 429 }]],
    ['a network error', [new TypeError('Failed to fetch')]],
    ['a vanished sighting', [token(A), { status: 404 }]],
    ['an answer without a token', [{ status: 200, body: {} }]],
  ] as [string, ScriptedReply[]][])(
    'fails on %s and keeps the earlier state',
    async (_name, replies) => {
      const { result } = run(replies, { state: { token: 'earlier' } });
      expect(await result).toEqual(failed);
    },
  );

  it('fails when the run is aborted', async () => {
    const controller = new AbortController();
    controller.abort();
    const { result } = run([token(A)], {
      signal: controller.signal,
      state: { token: 'earlier' },
    });
    expect(await result).toEqual(failed);
  });
});
