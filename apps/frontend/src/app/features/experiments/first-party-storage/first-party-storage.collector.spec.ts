import { collectorContext } from '../testing/collector-context';
import { ScriptedReply, scriptedFetch } from '../testing/scripted-fetch';
import { collectFirstPartyStorage } from './first-party-storage.collector';

const A = 'AAAAAAAAAAAAAAAAAAAAAA';
const B = 'BBBBBBBBBBBBBBBBBBBBBB';
const LINE = `visitor=${A}; Path=/api/experiments/first-party-storage; Max-Age=3600; Secure; HttpOnly; SameSite=Strict`;
const KEY = 'first-party-storage';

const visit = (
  cookieId: string,
  visits: number,
  cookieSent: boolean,
): ScriptedReply => ({
  status: 200,
  body: { cookieId, visits, cookieSent, setCookie: LINE },
});

function run(replies: readonly ScriptedReply[], signal?: AbortSignal) {
  const scripted = scriptedFetch(replies);
  return {
    result: collectFirstPartyStorage(
      collectorContext({
        fetch: scripted.fetch,
        ...(signal ? { signal } : {}),
      }),
    ),
    calls: scripted.calls,
  };
}

const stored = (): { id: string; storedAt: string; visits: number } =>
  JSON.parse(localStorage.getItem(KEY) ?? 'null');

describe('collectFirstPartyStorage', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('a first run asks twice and is recognised', async () => {
    const { result, calls } = run([visit(A, 1, false), visit(A, 2, true)]);
    const { outcome, readout, facts, state } = await result;
    expect(calls).toEqual([
      {
        url: '/api/experiments/first-party-storage/visits',
        method: 'POST',
        cache: 'no-store',
      },
      {
        url: '/api/experiments/first-party-storage/visits',
        method: 'POST',
        cache: 'no-store',
      },
    ]);
    expect(outcome).toEqual({ kind: 'exposed', reason: 'recognised' });
    expect(readout).toEqual({
      cookieId: A,
      setCookie: LINE,
      visits: 2,
      storageId: stored().id,
      storageVisits: 1,
    });
    expect(stored().id).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(facts).toEqual([
      { category: 'identifier', key: 'cookie-identifier', value: 'AAAA...' },
      {
        category: 'identifier',
        key: 'storage-identifier',
        value: `${stored().id.slice(0, 4)}...`,
      },
    ]);
    expect(state).toEqual({});
  });

  it('a later run asks once and counts on', async () => {
    await run([visit(A, 1, false), visit(A, 2, true)]).result;
    const number = stored().id;
    const { result, calls } = run([visit(A, 3, true)]);
    const { readout } = await result;
    expect(calls).toHaveLength(1);
    expect(readout).toMatchObject({
      visits: 3,
      storageId: number,
      storageVisits: 2,
    });
  });

  it('a browser that returns no cookie still shows the storage number', async () => {
    const { result } = run([visit(A, 1, false), visit(B, 1, false)]);
    const { outcome, readout, facts } = await result;
    expect(outcome).toEqual({ kind: 'exposed', reason: 'recognised' });
    expect(readout?.cookieId).toBeNull();
    expect(readout?.storageId).toBe(stored().id);
    expect(facts.map((fact) => fact.key)).toEqual(['storage-identifier']);
  });

  it('refused storage still shows the cookie number', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { result } = run([visit(A, 1, false), visit(A, 2, true)]);
    const { outcome, readout, facts } = await result;
    expect(outcome.kind).toBe('exposed');
    expect(readout).toMatchObject({
      cookieId: A,
      storageId: null,
      storageVisits: 0,
    });
    expect(facts.map((fact) => fact.key)).toEqual(['cookie-identifier']);
  });

  it('nothing kept is protected', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const { result } = run([visit(A, 1, false), visit(B, 1, false)]);
    const { outcome, readout, facts } = await result;
    expect(outcome).toEqual({ kind: 'protected', reason: 'nothing-kept' });
    expect(readout).toMatchObject({ cookieId: null, storageId: null });
    expect(facts).toEqual([
      { category: 'defence', key: 'storage-refused', value: '' },
    ]);
  });

  it('replaces an entry older than 60 minutes', async () => {
    const old = new Date(Date.now() - 61 * 60 * 1000).toISOString();
    localStorage.setItem(
      KEY,
      JSON.stringify({ id: B, storedAt: old, visits: 7 }),
    );
    const { readout } = await run([visit(A, 2, true)]).result;
    expect(readout?.storageId).not.toBe(B);
    expect(readout?.storageVisits).toBe(1);
  });

  it.each([
    'not json',
    '{"id":5}',
    '[]',
    '{"id":"x","storedAt":"never","visits":1}',
  ])('replaces the unreadable entry %s', async (text) => {
    localStorage.setItem(KEY, text);
    const { readout } = await run([visit(A, 2, true)]).result;
    expect(readout?.storageId).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(readout?.storageVisits).toBe(1);
  });

  it.each<ScriptedReply>([
    new TypeError('offline'),
    { status: 500 },
    { status: 429 },
    { status: 200, body: { cookieId: 5 } },
    { status: 200, body: [] },
  ])('fails without throwing on %o', async (reply) => {
    const { outcome, readout, facts } = await run([reply]).result;
    expect(outcome).toEqual({ kind: 'failed', reason: 'request-failed' });
    expect(readout).toBeNull();
    expect(facts).toEqual([]);
    expect(localStorage.length).toBe(0);
  });

  it('stops when aborted', async () => {
    const abort = new AbortController();
    abort.abort();
    const { outcome } = await run([visit(A, 1, false)], abort.signal).result;
    expect(outcome.kind).toBe('failed');
  });
});
