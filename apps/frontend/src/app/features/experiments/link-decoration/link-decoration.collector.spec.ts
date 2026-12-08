import { collectorContext } from '../testing/collector-context';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectLinkDecoration } from './link-decoration.collector';

const RUN = 'k3f9Qw2LxT0aBc8dEfGhIj';
const OLD = 'AAAAAAAAAAAAAAAAAAAAAA';
const RUNS = '/api/experiments/link-decoration/runs';
const TRIP = `https://news.localhost/article?technique=link-decoration&run=${RUN}&lang=de`;

const started: ScriptedReply = {
  status: 200,
  body: { runId: RUN, tripUrl: TRIP },
};
const judged = (verdict: string): ScriptedReply => ({
  status: 200,
  body: { verdict, newsReports: 2, shopReports: 1 },
});

function run(
  replies: readonly ScriptedReply[],
  overrides: Parameters<typeof collectorContext>[0] = {},
) {
  const scripted = scriptedFetch(replies);
  return {
    result: collectLinkDecoration(
      collectorContext({ fetch: scripted.fetch, ...overrides }),
    ),
    calls: scripted.calls,
  };
}

describe('collectLinkDecoration', () => {
  it('starts a trip and leaves for the news site', async () => {
    const { result, calls } = run([started], { locale: 'de' });
    expect(await result).toEqual({
      outcome: { kind: 'inconclusive', reason: 'trip-underway' },
      readout: null,
      facts: [],
      state: { run: RUN },
      continueAt: TRIP,
    });
    expect(calls).toEqual([
      { url: `${RUNS}?lang=de`, method: 'POST', cache: 'no-store' },
    ]);
  });

  it('takes an abandoned run along as previous', async () => {
    const { result, calls } = run([started], { state: { run: OLD } });
    await result;
    expect(calls[0].url).toBe(`${RUNS}?lang=en&previous=${OLD}`);
  });

  it.each([
    ['both-arrived', 'exposed', 'linked-both', ['followed-by-link']],
    [
      'only-unknown-arrived',
      'exposed',
      'linked-unknown-only',
      ['followed-by-link', 'known-parameter-removed'],
    ],
    [
      'only-known-arrived',
      'exposed',
      'linked-known-only',
      ['followed-by-link'],
    ],
    ['stripped', 'protected', 'stripped', ['link-identifiers-removed']],
    ['tracker-blocked', 'protected', 'tracker-blocked', ['tracker-not-loaded']],
    ['unclear', 'inconclusive', 'unclear', []],
  ] as const)(
    'reads the verdict %s on return',
    async (verdict, kind, reason, factKeys) => {
      const { result, calls } = run([judged(verdict)], {
        state: { run: RUN },
        returnedRun: RUN,
      });
      const { outcome, readout, facts, state, continueAt } = await result;
      expect(calls).toEqual([
        { url: `${RUNS}/${RUN}`, method: 'DELETE', cache: 'no-store' },
      ]);
      expect(outcome).toEqual({ kind, reason });
      expect(readout).toEqual({ verdict, newsReports: 2, shopReports: 1 });
      expect(facts.map((fact) => fact.key)).toEqual(factKeys);
      expect(facts.every((fact) => fact.value === '')).toBe(true);
      expect(state).toEqual({});
      expect(continueAt).toBeUndefined();
    },
  );

  it('a run the server no longer knows is unclear', async () => {
    const { outcome } = await run([{ status: 404 }], {
      state: { run: RUN },
      returnedRun: RUN,
    }).result;
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'unclear' });
  });

  it('asks nothing for a run in the address that is not its own', async () => {
    const { result, calls } = run([], {
      state: { run: OLD },
      returnedRun: RUN,
    });
    expect((await result).outcome).toEqual({
      kind: 'inconclusive',
      reason: 'unclear',
    });
    expect(calls).toEqual([]);
  });

  it.each<ScriptedReply>([
    new TypeError('offline'),
    { status: 500 },
    { status: 429 },
    { status: 200, body: { runId: RUN } },
  ])(
    'fails without leaving when the run cannot be started: %o',
    async (reply) => {
      const result = await run([reply]).result;
      expect(result.outcome).toEqual({
        kind: 'failed',
        reason: 'request-failed',
      });
      expect(result.continueAt).toBeUndefined();
    },
  );

  it.each<ScriptedReply>([
    new TypeError('offline'),
    { status: 500 },
    {
      status: 200,
      body: { verdict: 'something-else', newsReports: 1, shopReports: 1 },
    },
    { status: 200, body: { verdict: 'unclear' } },
  ])('fails on return when the result cannot be read: %o', async (reply) => {
    const { outcome, readout } = await run([reply], {
      state: { run: RUN },
      returnedRun: RUN,
    }).result;
    expect(outcome.kind).toBe('failed');
    expect(readout).toBeNull();
  });
});
