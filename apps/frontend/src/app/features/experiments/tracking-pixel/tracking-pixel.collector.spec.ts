import { collectorContext } from '../testing/collector-context';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectTrackingPixel } from './tracking-pixel.collector';

const RUN = 'k3f9Qw2LxT0aBc8dEfGhIj';
const PIXEL = `https://tracker.localhost/pixel.gif?run=${RUN}`;
const RUNS = '/api/experiments/tracking-pixel/runs';

const started: ScriptedReply = {
  status: 200,
  body: { runId: RUN, pixelUrl: PIXEL },
};
const noted = (requests: number, cookieReturned: boolean): ScriptedReply => ({
  status: 200,
  body: {
    requests,
    ...(requests > 0
      ? { seenOn: 'lab', firstSeenAt: '2026-12-08T10:00:00Z' }
      : {}),
    sameAddress: requests > 0,
    sameBrowser: requests > 0,
    cookieReturned,
  },
});

let loads: string[];
let finished: number;
let imagesLoad: boolean;

class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;

  set src(url: string) {
    loads.push(`${url} after ${finished}`);
    setTimeout(() => {
      finished++;
      (imagesLoad ? this.onload : this.onerror)?.();
    });
  }
}

function run(replies: readonly ScriptedReply[], signal?: AbortSignal) {
  const scripted = scriptedFetch(replies);
  return {
    result: collectTrackingPixel(
      collectorContext({
        fetch: scripted.fetch,
        ...(signal ? { signal } : {}),
      }),
    ),
    calls: scripted.calls,
  };
}

describe('collectTrackingPixel', () => {
  beforeEach(() => {
    loads = [];
    finished = 0;
    imagesLoad = true;
    vi.stubGlobal('Image', FakeImage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('asks the tracker twice, one after the other, then takes the run off the server', async () => {
    const { result, calls } = run([started, noted(2, true)]);
    await result;
    expect(loads).toEqual([`${PIXEL}&n=1 after 0`, `${PIXEL}&n=2 after 1`]);
    expect(calls).toEqual([
      { url: RUNS, method: 'POST', cache: 'no-store' },
      { url: `${RUNS}/${RUN}`, method: 'DELETE', cache: 'no-store' },
    ]);
  });

  it('reports a tracker that saw the visitor and got its cookie back', async () => {
    const { outcome, readout, facts, state } = await run([
      started,
      noted(2, true),
    ]).result;
    expect(outcome).toEqual({ kind: 'exposed', reason: 'seen-with-cookie' });
    expect(readout).toEqual({
      requests: 2,
      seenOn: 'lab',
      firstSeenAt: '2026-12-08T10:00:00Z',
      sameAddress: true,
      sameBrowser: true,
      cookieReturned: true,
    });
    expect(facts).toEqual([
      { category: 'journey', key: 'seen-by-tracker', value: '' },
      { category: 'identifier', key: 'tracker-cookie-kept', value: '' },
    ]);
    expect(state).toEqual({});
  });

  it('reports a tracker that saw the visitor without a cookie', async () => {
    const { outcome, facts } = await run([started, noted(2, false)]).result;
    expect(outcome).toEqual({ kind: 'exposed', reason: 'seen-without-cookie' });
    expect(facts).toEqual([
      { category: 'journey', key: 'seen-by-tracker', value: '' },
      { category: 'defence', key: 'tracker-cookie-refused', value: '' },
    ]);
  });

  it('reads images that never arrived as blocked', async () => {
    imagesLoad = false;
    const { outcome, readout, facts } = await run([started, noted(0, false)])
      .result;
    expect(outcome).toEqual({ kind: 'protected', reason: 'blocked' });
    expect(readout).toMatchObject({
      requests: 0,
      seenOn: null,
      firstSeenAt: null,
    });
    expect(facts).toEqual([
      { category: 'defence', key: 'pixel-blocked', value: '' },
    ]);
  });

  it('reads a loaded image the tracker did not count as unclear', async () => {
    const { outcome, facts } = await run([started, noted(0, false)]).result;
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'not-attributed' });
    expect(facts).toEqual([]);
  });

  it.each<ScriptedReply>([
    new TypeError('offline'),
    { status: 500 },
    { status: 429 },
    { status: 200, body: { runId: 5 } },
  ])(
    'fails without loading an image when the run cannot be started: %o',
    async (reply) => {
      const { outcome } = await run([reply]).result;
      expect(outcome).toEqual({ kind: 'failed', reason: 'request-failed' });
      expect(loads).toEqual([]);
    },
  );

  it.each<ScriptedReply>([
    new TypeError('offline'),
    { status: 404 },
    { status: 200, body: { requests: 'two' } },
  ])('fails when the result cannot be read: %o', async (reply) => {
    const { outcome, readout } = await run([started, reply]).result;
    expect(outcome.kind).toBe('failed');
    expect(readout).toBeNull();
  });

  it('stops when aborted', async () => {
    const abort = new AbortController();
    abort.abort();
    const { outcome } = await run([started], abort.signal).result;
    expect(outcome.kind).toBe('failed');
    expect(loads).toEqual([]);
  });

  it('takes the run off the server when its result could not be read', async () => {
    const { result, calls } = run([started, { status: 500 }, { status: 404 }]);
    expect((await result).outcome.kind).toBe('failed');
    expect(calls.map((call) => `${call.method} ${call.url}`)).toEqual([
      `POST ${RUNS}`,
      `DELETE ${RUNS}/${RUN}`,
      `DELETE ${RUNS}/${RUN}`,
    ]);
  });

  it('gives up on an image that never answers once the run is aborted', async () => {
    class SilentImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      src = '';
    }
    vi.stubGlobal('Image', SilentImage);
    const abort = new AbortController();
    const { result } = run(
      [started, new TypeError('aborted'), { status: 200, body: {} }],
      abort.signal,
    );
    await new Promise((done) => setTimeout(done));
    abort.abort();
    expect((await result).outcome.kind).toBe('failed');
  });
});
