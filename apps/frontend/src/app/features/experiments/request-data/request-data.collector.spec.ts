import { collectorContext } from '../testing/collector-context';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectRequestData } from './request-data.collector';

const FIREFOX_ON_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0';

const ANSWER = {
  ipAddress: '203.0.113.7',
  ipVersion: 'IPv4',
  city: 'Hamburg',
  countryCode: 'DE',
  network: 'Example Net',
  userAgent: FIREFOX_ON_MAC,
  acceptLanguage: 'de-DE,de;q=0.9,en;q=0.8',
  globalPrivacyControl: false,
};

function run(reply: ScriptedReply, signal = new AbortController().signal) {
  const scripted = scriptedFetch([reply]);
  return {
    result: collectRequestData(
      collectorContext({ fetch: scripted.fetch, signal }),
    ),
    calls: scripted.calls,
  };
}

describe('collectRequestData', () => {
  afterEach(() => vi.restoreAllMocks());

  const referrer = (value: string) =>
    vi.spyOn(document, 'referrer', 'get').mockReturnValue(value);

  it('maps the server answer', async () => {
    const { result, calls } = run({ status: 200, body: ANSWER });
    const { outcome, readout, state } = await result;
    expect(outcome).toEqual({ kind: 'exposed', reason: 'request-read' });
    expect(readout).toEqual({
      ipAddress: '203.0.113.7',
      ipVersion: 'IPv4',
      city: 'Hamburg',
      countryCode: 'DE',
      network: 'Example Net',
      browser: 'Firefox',
      system: 'macOS',
      userAgent: FIREFOX_ON_MAC,
      languages: ['de-DE', 'de', 'en'],
      globalPrivacyControl: false,
    });
    expect(state).toEqual({});
    expect(calls).toEqual([
      {
        url: '/api/experiments/request-data',
        method: 'GET',
        cache: 'no-store',
      },
    ]);
  });

  it('builds a fact for every known value', async () => {
    const { facts } = await run({ status: 200, body: ANSWER }).result;
    expect(facts).toEqual([
      { category: 'location', key: 'ip-address', value: '203.0.113.7' },
      { category: 'location', key: 'ip-location', value: 'Hamburg, DE' },
      { category: 'location', key: 'network', value: 'Example Net' },
      { category: 'device', key: 'browser', value: 'Firefox' },
      { category: 'device', key: 'system', value: 'macOS' },
      { category: 'device', key: 'languages', value: 'de-DE, de, en' },
    ]);
  });

  it('builds facts only for known values', async () => {
    const { facts } = await run({
      status: 200,
      body: {
        ipAddress: '203.0.113.7',
        ipVersion: 'IPv4',
        userAgent: 'curl/8.0',
        acceptLanguage: '',
        globalPrivacyControl: false,
      },
    }).result;
    expect(facts).toEqual([
      { category: 'location', key: 'ip-address', value: '203.0.113.7' },
    ]);
  });

  it('names the country alone when the city is unknown', async () => {
    const { facts } = await run({
      status: 200,
      body: { ...ANSWER, city: undefined },
    }).result;
    expect(facts).toContainEqual({
      category: 'location',
      key: 'ip-location',
      value: 'DE',
    });
  });

  it('reports the hostname of the page the visitor came from', async () => {
    referrer('https://news.example/some/article?id=1');
    const { readout, facts } = await run({ status: 200, body: ANSWER }).result;
    expect(readout?.cameFrom).toBe('news.example');
    expect(facts).toContainEqual({
      category: 'journey',
      key: 'came-from',
      value: 'news.example',
    });
  });

  it.each(['', `${location.origin}/en/lab`, 'not a url'])(
    'omits where the visitor came from for "%s"',
    async (value) => {
      referrer(value);
      const { readout, facts } = await run({ status: 200, body: ANSWER })
        .result;
      expect(readout?.cameFrom).toBeUndefined();
      expect(facts.map((fact) => fact.key)).not.toContain('came-from');
    },
  );

  const FAILED = {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: {},
  };

  it('fails on a server error', async () => {
    expect(await run({ status: 500 }).result).toEqual(FAILED);
  });

  it('fails when the rate limit answers', async () => {
    expect(await run({ status: 429 }).result).toEqual(FAILED);
  });

  it('fails on an answer that is not the expected shape', async () => {
    expect(await run({ status: 200, body: { ipAddress: 7 } }).result).toEqual(
      FAILED,
    );
  });

  it('fails on a network error', async () => {
    expect(await run(new TypeError('offline')).result).toEqual(FAILED);
  });

  it('fails when the run was aborted', async () => {
    const abort = new AbortController();
    abort.abort();
    expect(
      await run({ status: 200, body: ANSWER }, abort.signal).result,
    ).toEqual(FAILED);
  });
});
