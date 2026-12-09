import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { collectorContext } from '../testing/collector-context';
import { forgetCookieRespawning } from './cookie-respawning.cleanup';
import { collectCookieRespawning } from './cookie-respawning.collector';

const neverCalled = (() => {
  throw new Error('this experiment must not call the server');
}) as unknown as typeof fetch;

describe('forgetCookieRespawning', () => {
  beforeEach(() => {
    document.cookie = 'respawn_id=; Path=/; Max-Age=0';
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
  });

  afterEach(() => vi.restoreAllMocks());

  it('removes the cookie, the storage entry and the database', async () => {
    const first = await collectCookieRespawning(
      collectorContext({ fetch: neverCalled }),
    );
    expect(document.cookie).toContain('respawn_id=');
    await forgetCookieRespawning(first.state, neverCalled);
    expect(document.cookie).not.toContain('respawn_id=');
    expect(localStorage.length).toBe(0);
    expect(await indexedDB.databases()).toEqual([]);
    const next = await collectCookieRespawning(
      collectorContext({ fetch: neverCalled }),
    );
    expect(next.outcome.reason).toBe('stored');
    expect(next.state['id']).not.toBe(first.state['id']);
  });

  it('does nothing without leftovers', async () => {
    await expect(
      forgetCookieRespawning({}, neverCalled),
    ).resolves.toBeUndefined();
  });

  it('leaves other entries of the site alone', async () => {
    localStorage.setItem('first-party-storage', 'kept');
    await forgetCookieRespawning({}, neverCalled);
    expect(localStorage.getItem('first-party-storage')).toBe('kept');
  });

  it('counts a browser without database access as clean', async () => {
    vi.spyOn(indexedDB, 'deleteDatabase').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    await expect(
      forgetCookieRespawning({}, neverCalled),
    ).resolves.toBeUndefined();
  });

  it('throws when the database cannot be deleted', async () => {
    vi.spyOn(indexedDB, 'deleteDatabase').mockImplementation(() => {
      const request = {} as IDBOpenDBRequest;
      queueMicrotask(() => request.onblocked?.({} as IDBVersionChangeEvent));
      return request;
    });
    await expect(forgetCookieRespawning({}, neverCalled)).rejects.toThrow(
      'the database is still open',
    );
  });
});
