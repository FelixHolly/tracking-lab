import { TechniqueState } from '../experiment.model';
import { collectorContext } from '../testing/collector-context';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectCanvasFingerprint } from './canvas-fingerprint.collector';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const IMAGE = 'data:image/png;base64,AAAA';
const PIXELS = [10, 20, 30, 255, 40, 50, 60, 255];
const OTHER_PIXELS = [11, 20, 30, 255, 40, 50, 60, 255];
const EMPTY = [0, 0, 0, 0, 0, 0, 0, 0];
const TAB = 'T'.repeat(22);
const TAB_NUMBER = /^[A-Za-z0-9_-]{22}$/;

async function hashOf(pixels: readonly number[]): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new Uint8ClampedArray(pixels),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/** The reads the browser gives, in the order the collector asks: the picture twice, then an untouched canvas. */
function browserReturns(
  first: readonly number[],
  second: readonly number[] = first,
  untouched: readonly number[] = EMPTY,
): void {
  const reads = [first, second, untouched];
  const pen = new Proxy(
    {},
    {
      get: (_target, property) =>
        property === 'getImageData'
          ? () => ({ data: new Uint8ClampedArray(reads.shift() ?? EMPTY) })
          : () => undefined,
      set: () => true,
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    pen as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(IMAGE);
}

function press(
  replies: readonly ScriptedReply[] = [],
  state: TechniqueState = {},
  action: string | null = null,
  signal?: AbortSignal,
) {
  const scripted = scriptedFetch(replies);
  const kept: TechniqueState[] = [];
  return {
    result: collectCanvasFingerprint(
      collectorContext({
        fetch: scripted.fetch,
        state,
        action,
        keep: (saved) => kept.push(saved),
        ...(signal ? { signal } : {}),
      }),
    ),
    calls: scripted.calls,
    kept,
  };
}

const seen = (seenElsewhere: number, fromThisTab: number): ScriptedReply => ({
  status: 200,
  body: { seenElsewhere, fromThisTab },
});

const sent = (fingerprint: string, sightings: number): TechniqueState => ({
  tab: TAB,
  [fingerprint]: String(sightings),
});

describe('collectCanvasFingerprint', () => {
  let fingerprint: string;

  beforeEach(async () => {
    fingerprint = await hashOf(PIXELS);
    browserReturns(PIXELS);
  });

  afterEach(() => vi.restoreAllMocks());

  it('drawing sends nothing, keeps nothing and offers the question', async () => {
    const { result, calls, kept } = press();
    const { outcome, readout, facts, state, offers } = await result;
    expect(calls).toEqual([]);
    expect(kept).toEqual([]);
    expect(fingerprint).toMatch(/^[0-9a-f]{64}$/);
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'drawn' });
    expect(readout).toEqual({
      image: IMAGE,
      fingerprint,
      secondFingerprint: null,
      seenElsewhere: null,
      seenFromThisTab: 0,
    });
    expect(facts).toEqual([]);
    expect(state).toEqual({});
    expect(offers).toBe('recognise');
  });

  it('draws on a canvas of 280 by 80 that is never added to the page', async () => {
    const created = vi.spyOn(document, 'createElement');
    await press().result;
    const canvases = created.mock.results
      .map((call) => call.value as HTMLElement)
      .filter((element) => element instanceof HTMLCanvasElement);
    expect(canvases.length).toBeGreaterThan(0);
    for (const canvas of canvases) {
      expect([canvas.width, canvas.height]).toEqual([280, 80]);
      expect(canvas.isConnected).toBe(false);
    }
  });

  it('the question sends the fingerprint and the number of the tab, nothing else', async () => {
    const { result, calls } = press([seen(0, 1)], { tab: TAB }, 'recognise');
    await result;
    expect(calls).toEqual([
      {
        url: SIGHTINGS,
        method: 'POST',
        cache: 'no-store',
        body: JSON.stringify({ fingerprint, tab: TAB }),
      },
    ]);
  });

  it('the first question picks a number for the tab', async () => {
    const { result, calls } = press([seen(0, 1)], {}, 'recognise');
    const { state } = await result;
    expect(state['tab']).toMatch(TAB_NUMBER);
    expect(calls[0].body).toBe(
      JSON.stringify({ fingerprint, tab: state['tab'] }),
    );
  });

  it('two tabs pick different numbers', async () => {
    const first = await press([seen(0, 1)], {}, 'recognise').result;
    browserReturns(PIXELS);
    const second = await press([seen(0, 1)], {}, 'recognise').result;
    expect(second.state['tab']).not.toBe(first.state['tab']);
  });

  it('a number that is no tab number is replaced', async () => {
    const { result } = press([seen(0, 1)], { tab: 'x&y' }, 'recognise');
    expect((await result).state['tab']).toMatch(TAB_NUMBER);
  });

  it('keeps the number and the picture before anything is sent', async () => {
    const order: string[] = [];
    const scripted = scriptedFetch([seen(0, 1)]);
    const kept: TechniqueState[] = [];
    await collectCanvasFingerprint(
      collectorContext({
        fetch: (...request) => {
          order.push('sent');
          return scripted.fetch(...request);
        },
        action: 'recognise',
        keep: (saved) => {
          order.push('kept');
          kept.push(saved);
        },
      }),
    );
    expect(order).toEqual(['kept', 'sent']);
    expect(kept).toEqual([{ tab: kept[0]['tab'], [fingerprint]: '0' }]);
    expect(kept[0]['tab']).toMatch(TAB_NUMBER);
  });

  it('keeps what is needed to forget a question whose answer never arrives', async () => {
    const other = await hashOf(OTHER_PIXELS);
    const given = { ...sent(fingerprint, 2), [other]: '1' };
    const { result, kept } = press(
      [new TypeError('offline')],
      given,
      'recognise',
    );
    expect((await result).outcome.kind).toBe('failed');
    expect(kept).toEqual([given]);
  });

  it('a first question from this tab is not a recognition', async () => {
    const { result } = press([seen(0, 1)], { tab: TAB }, 'recognise');
    const { outcome, readout, facts, state, offers } = await result;
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'only-this-tab' });
    expect(readout).toMatchObject({ seenElsewhere: 0, seenFromThisTab: 1 });
    expect(facts).toEqual([]);
    expect(state).toEqual(sent(fingerprint, 1));
    expect(offers).toBe('recognise');
  });

  it('takes the count of its own sightings from the server', async () => {
    const { result } = press([seen(0, 5)], sent(fingerprint, 2), 'recognise');
    const { outcome, readout, state } = await result;
    expect(outcome.reason).toBe('only-this-tab');
    expect(readout).toMatchObject({ seenElsewhere: 0, seenFromThisTab: 5 });
    expect(state).toEqual(sent(fingerprint, 5));
  });

  it('a sighting from elsewhere is a recognition', async () => {
    const { result } = press([seen(2, 2)], sent(fingerprint, 1), 'recognise');
    const { outcome, readout, facts, state, offers } = await result;
    expect(outcome).toEqual({ kind: 'exposed', reason: 'recognised' });
    expect(readout).toMatchObject({ seenElsewhere: 2, seenFromThisTab: 2 });
    expect(facts).toEqual([
      {
        category: 'identifier',
        key: 'canvas-picture',
        value: `${fingerprint.slice(0, 8)}...`,
      },
    ]);
    expect(state).toEqual({ ...sent(fingerprint, 2), recognised: fingerprint });
    expect(offers).toBe('recognise');
  });

  it('once recognised, drawing and asking again keep the proof', async () => {
    const proven = { ...sent(fingerprint, 2), recognised: fingerprint };
    const drawn = await press([], proven).result;
    expect(drawn.outcome).toEqual({ kind: 'exposed', reason: 'drawn' });
    expect(drawn.facts.map((fact) => fact.key)).toEqual(['canvas-picture']);
    expect(drawn.state).toEqual(proven);
    expect(drawn.readout?.seenFromThisTab).toBe(2);

    browserReturns(PIXELS);
    const asked = await press([seen(0, 3)], proven, 'recognise').result;
    expect(asked.outcome).toEqual({
      kind: 'exposed',
      reason: 'recognised-earlier',
    });
    expect(asked.state).toEqual({
      ...sent(fingerprint, 3),
      recognised: fingerprint,
    });
  });

  it('another picture than last time starts at zero and inherits no proof', async () => {
    const other = await hashOf(OTHER_PIXELS);
    const earlier = { ...sent(other, 4), recognised: other };
    const drawn = await press([], earlier).result;
    expect(drawn.outcome.kind).toBe('inconclusive');
    expect(drawn.readout?.seenFromThisTab).toBe(0);
    expect(drawn.state).toEqual(earlier);

    browserReturns(PIXELS);
    const asked = await press([seen(0, 1)], earlier, 'recognise').result;
    expect(asked.outcome).toEqual({
      kind: 'inconclusive',
      reason: 'only-this-tab',
    });
    expect(asked.state).toEqual({ ...earlier, [fingerprint]: '1' });
  });

  it.each([null, 'recognise'])(
    'two different reads are protected and nothing is offered or sent (action %s)',
    async (action) => {
      browserReturns(PIXELS, OTHER_PIXELS);
      const given = sent(fingerprint, 1);
      const { result, calls } = press([], given, action);
      const { outcome, readout, facts, state, offers } = await result;
      expect(calls).toEqual([]);
      expect(outcome).toEqual({
        kind: 'protected',
        reason: 'changes-every-read',
      });
      expect(readout).toMatchObject({
        fingerprint,
        secondFingerprint: await hashOf(OTHER_PIXELS),
        seenElsewhere: null,
      });
      expect(facts).toEqual([
        { category: 'defence', key: 'canvas-noise', value: '' },
      ]);
      expect(state).toEqual(given);
      expect(offers).toBeUndefined();
    },
  );

  it('a picture equal to an untouched canvas is protected', async () => {
    browserReturns(PIXELS, PIXELS, PIXELS);
    const { result, calls } = press([], {}, 'recognise');
    const { outcome, readout, facts, offers } = await result;
    expect(calls).toEqual([]);
    expect(outcome).toEqual({ kind: 'protected', reason: 'read-blocked' });
    expect(readout).toEqual({
      image: null,
      fingerprint: null,
      secondFingerprint: null,
      seenElsewhere: null,
      seenFromThisTab: 0,
    });
    expect(facts).toEqual([
      { category: 'defence', key: 'canvas-read-blocked', value: '' },
    ]);
    expect(offers).toBeUndefined();
  });

  it('no drawing context is protected', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const { outcome } = await press().result;
    expect(outcome).toEqual({ kind: 'protected', reason: 'read-blocked' });
  });

  it('an exception while reading is protected', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => {
        throw new DOMException('refused', 'SecurityError');
      },
    );
    const { outcome, state } = await press([], sent(fingerprint, 1)).result;
    expect(outcome).toEqual({ kind: 'protected', reason: 'read-blocked' });
    expect(state).toEqual(sent(fingerprint, 1));
  });

  it('a refused data address still gives the fingerprint', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(
      () => {
        throw new DOMException('refused', 'SecurityError');
      },
    );
    const { outcome, readout } = await press().result;
    expect(outcome.reason).toBe('drawn');
    expect(readout).toMatchObject({ image: null, fingerprint });
  });

  it.each<[string, ScriptedReply]>([
    ['a network error', new TypeError('offline')],
    ['status 400', { status: 400 }],
    ['status 429', { status: 429 }],
    ['status 500', { status: 500 }],
    [
      'a malformed answer',
      { status: 200, body: { seenElsewhere: 'often', fromThisTab: 1 } },
    ],
    [
      'a negative count',
      { status: 200, body: { seenElsewhere: -1, fromThisTab: 1 } },
    ],
    [
      'an answer that leaves out this tab',
      { status: 200, body: { seenElsewhere: 1 } },
    ],
    [
      'an answer in which this tab sent nothing',
      { status: 200, body: { seenElsewhere: 1, fromThisTab: 0 } },
    ],
  ])('fails on %s and keeps the state', async (_name, reply) => {
    const given = sent(fingerprint, 1);
    const { outcome, readout, state, offers } = await press(
      [reply],
      given,
      'recognise',
    ).result;
    expect(outcome).toEqual({ kind: 'failed', reason: 'request-failed' });
    expect(readout).toBeNull();
    expect(state).toEqual(given);
    expect(offers).toBeUndefined();
  });

  it('stops when aborted', async () => {
    const abort = new AbortController();
    abort.abort();
    const { result } = press([seen(0, 1)], {}, 'recognise', abort.signal);
    expect((await result).outcome.kind).toBe('failed');
  });
});
