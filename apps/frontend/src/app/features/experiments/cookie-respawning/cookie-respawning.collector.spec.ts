import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { TechniqueState } from '../experiment.model';
import { collectorContext } from '../testing/collector-context';
import { collectCookieRespawning } from './cookie-respawning.collector';

const KEY = 'cookie-respawning';
const ID = /^[A-Za-z0-9_-]{22}$/;
const OLD = 'AAAAAAAAAAAAAAAAAAAAAA';
const START = new Date('2026-12-09T10:00:00.000Z');
const MINUTE = 60_000;

interface Copy {
  id: string;
  storedAt: string;
}

const neverCalled = (() => {
  throw new Error('this experiment must not call the server');
}) as unknown as typeof fetch;

function press(state: TechniqueState = {}, action: string | null = null) {
  return collectCookieRespawning(
    collectorContext({ fetch: neverCalled, state, action }),
  );
}

const jarNow = (): string | null =>
  document.cookie
    .split('; ')
    .find((entry) => entry.startsWith('respawn_id=')) ?? null;

const inStorage = (): Copy | null =>
  JSON.parse(localStorage.getItem(KEY) ?? 'null');

function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(KEY, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('kept');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function inDatabase(): Promise<Copy | null> {
  const db = await database();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('kept').objectStore('kept').get('id');
      request.onsuccess = () => resolve((request.result as Copy) ?? null);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

async function putInDatabase(copy: unknown): Promise<void> {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction('kept', 'readwrite');
      transaction.objectStore('kept').put(copy, 'id');
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

const emptyJar = (): void => {
  document.cookie = 'respawn_id=; Path=/; Max-Age=0';
};

const ago = (minutes: number): string =>
  new Date(Date.now() - minutes * MINUTE).toISOString();

describe('collectCookieRespawning', () => {
  let written: string[];
  let cookieWrites: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(START);
    emptyJar();
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    written = [];
    const jar = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    cookieWrites = vi
      .spyOn(document, 'cookie', 'set')
      .mockImplementation((line) => {
        written.push(line);
        jar?.set?.call(document, line);
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('a first visit stores the number in three places and offers to delete the cookie', async () => {
    const { outcome, readout, facts, state, offers } = await press();
    const id = state['id'];
    expect(id).toMatch(ID);
    expect(written).toEqual([
      `respawn_id=${id}; Path=/; Max-Age=3600; Secure; SameSite=Strict`,
    ]);
    expect(jarNow()).toBe(`respawn_id=${id}`);
    expect(inStorage()).toEqual({ id, storedAt: START.toISOString() });
    expect(await inDatabase()).toEqual({ id, storedAt: START.toISOString() });
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'stored' });
    expect(readout).toEqual({
      jar: [{ moment: 'now', cookie: `respawn_id=${id}` }],
      copies: ['storage', 'database'],
      restoredFrom: null,
    });
    expect(facts).toEqual([]);
    expect(state).toEqual({ id, storedAt: START.toISOString() });
    expect(offers).toBe('delete-cookie');
  });

  it('a visit with the cookie in place brings nothing back', async () => {
    const first = await press();
    written.length = 0;
    const { outcome, readout, state, offers } = await press(first.state);
    expect(written).toEqual([]);
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'still-there' });
    expect(readout).toEqual({
      jar: [{ moment: 'now', cookie: `respawn_id=${first.state['id']}` }],
      copies: ['storage', 'database'],
      restoredFrom: null,
    });
    expect(state).toEqual(first.state);
    expect(offers).toBe('delete-cookie');
  });

  it('deleting the cookie empties the jar and leaves the copies', async () => {
    const first = await press();
    const id = first.state['id'];
    written.length = 0;
    const { outcome, readout, state, offers } = await press(
      first.state,
      'delete-cookie',
    );
    expect(written).toEqual([
      'respawn_id=; Path=/; Max-Age=0; Secure; SameSite=Strict',
    ]);
    expect(jarNow()).toBeNull();
    expect(inStorage()?.id).toBe(id);
    expect((await inDatabase())?.id).toBe(id);
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'cookie-deleted' });
    expect(readout).toEqual({
      jar: [
        { moment: 'before-deletion', cookie: `respawn_id=${id}` },
        { moment: 'after-deletion', cookie: null },
      ],
      copies: ['storage', 'database'],
      restoredFrom: null,
    });
    expect(state).toEqual(first.state);
    expect(offers).toBeUndefined();
  });

  it('a visit after the deletion brings the same number back from storage', async () => {
    const first = await press();
    const id = first.state['id'];
    const deleted = await press(first.state, 'delete-cookie');
    const { outcome, readout, facts, state, offers } = await press(
      deleted.state,
    );
    expect(jarNow()).toBe(`respawn_id=${id}`);
    expect(outcome).toEqual({ kind: 'exposed', reason: 'respawned' });
    expect(readout).toEqual({
      jar: [
        { moment: 'before-deletion', cookie: `respawn_id=${id}` },
        { moment: 'after-deletion', cookie: null },
        { moment: 'after-respawning', cookie: `respawn_id=${id}` },
      ],
      copies: ['storage', 'database'],
      restoredFrom: 'storage',
    });
    expect(facts).toEqual([
      {
        category: 'identifier',
        key: 'respawned-identifier',
        value: `${id.slice(0, 4)}...`,
      },
    ]);
    expect(state).toEqual({ ...first.state, proven: 'true' });
    expect(offers).toBe('delete-cookie');
  });

  it('comes back from the database when storage is empty too', async () => {
    const first = await press();
    emptyJar();
    localStorage.clear();
    const { outcome, readout } = await press(first.state);
    expect(outcome.reason).toBe('respawned');
    expect(readout?.restoredFrom).toBe('database');
    expect(jarNow()).toBe(`respawn_id=${first.state['id']}`);
    expect(inStorage()?.id).toBe(first.state['id']);
  });

  it('comes back in a tab that never saw the number', async () => {
    const first = await press();
    emptyJar();
    const { outcome, state } = await press({});
    expect(outcome).toEqual({ kind: 'exposed', reason: 'respawned' });
    expect(state['id']).toBe(first.state['id']);
  });

  it('a cookie brought back after 30 minutes gets 30 minutes', async () => {
    const first = await press();
    emptyJar();
    vi.setSystemTime(new Date(START.getTime() + 30 * MINUTE));
    written.length = 0;
    await press(first.state);
    expect(written).toEqual([
      `respawn_id=${first.state['id']}; Path=/; Max-Age=1800; Secure; SameSite=Strict`,
    ]);
    expect(inStorage()?.storedAt).toBe(START.toISOString());
  });

  it('after the hour the next visit is a first visit', async () => {
    const first = await press();
    emptyJar();
    vi.setSystemTime(new Date(START.getTime() + 61 * MINUTE));
    const { outcome, state } = await press(first.state);
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'stored' });
    expect(state['id']).toMatch(ID);
    expect(state['id']).not.toBe(first.state['id']);
    expect(state['proven']).toBeUndefined();
  });

  it('with every copy gone the old number does not come back', async () => {
    const first = await press();
    const proven = { ...first.state, proven: 'true' };
    emptyJar();
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    const { outcome, readout, facts, state, offers } = await press(proven);
    expect(outcome).toEqual({ kind: 'protected', reason: 'every-copy-gone' });
    expect(state['id']).not.toBe(first.state['id']);
    expect(state['proven']).toBeUndefined();
    expect(readout?.jar).toEqual([
      { moment: 'on-arrival', cookie: null },
      { moment: 'now', cookie: `respawn_id=${state['id']}` },
    ]);
    expect(facts).toEqual([
      { category: 'defence', key: 'all-copies-removed', value: '' },
    ]);
    expect(offers).toBe('delete-cookie');
  });

  it('once shown, the proof survives further presses', async () => {
    const first = await press();
    emptyJar();
    const respawned = await press(first.state);
    const fact = respawned.facts;
    const still = await press(respawned.state);
    expect(still.outcome).toEqual({ kind: 'exposed', reason: 'still-there' });
    expect(still.facts).toEqual(fact);
    const deleted = await press(still.state, 'delete-cookie');
    expect(deleted.outcome).toEqual({
      kind: 'exposed',
      reason: 'cookie-deleted',
    });
    expect(deleted.facts).toEqual(fact);
    expect(deleted.state['proven']).toBe('true');
  });

  it('a visit restores a missing copy from the other one', async () => {
    const first = await press();
    localStorage.clear();
    const { readout } = await press(first.state);
    expect(inStorage()).toEqual({
      id: first.state['id'],
      storedAt: START.toISOString(),
    });
    expect(readout?.copies).toEqual(['storage', 'database']);
  });

  it('a visit with the cookie but no copy invents none', async () => {
    const first = await press();
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    const { outcome, readout, offers } = await press(first.state);
    expect(outcome.reason).toBe('still-there');
    expect(readout?.copies).toEqual([]);
    expect(inStorage()).toBeNull();
    expect(offers).toBeUndefined();
  });

  it('deleting the cookie when no copy is left says so', async () => {
    const first = await press();
    localStorage.clear();
    globalThis.indexedDB = new IDBFactory();
    const { outcome, readout, facts, state, offers } = await press(
      { ...first.state, proven: 'true' },
      'delete-cookie',
    );
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'nothing-left' });
    expect(readout).toEqual({
      jar: [
        {
          moment: 'before-deletion',
          cookie: `respawn_id=${first.state['id']}`,
        },
        { moment: 'after-deletion', cookie: null },
      ],
      copies: [],
      restoredFrom: null,
    });
    expect(facts).toEqual([]);
    expect(state).toEqual({});
    expect(offers).toBeUndefined();
  });

  it('a copy in its last second no longer counts', async () => {
    const first = await press();
    emptyJar();
    vi.setSystemTime(new Date(START.getTime() + 60 * MINUTE - 500));
    const { outcome, state } = await press(first.state);
    expect(outcome.reason).toBe('stored');
    expect(state['id']).not.toBe(first.state['id']);
  });

  it('refused storage leaves the database copy', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    const { outcome, readout } = await press();
    expect(outcome.reason).toBe('stored');
    expect(readout?.copies).toEqual(['database']);
  });

  it('a refused database leaves the storage copy', async () => {
    vi.spyOn(indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    const { outcome, readout } = await press();
    expect(outcome.reason).toBe('stored');
    expect(readout?.copies).toEqual(['storage']);
  });

  it('a database that never answers counts as refused', async () => {
    vi.useFakeTimers();
    vi.spyOn(indexedDB, 'open').mockImplementation(
      () => ({}) as IDBOpenDBRequest,
    );
    const pending = press();
    await vi.advanceTimersByTimeAsync(3_100);
    const { outcome, readout } = await pending;
    expect(outcome.reason).toBe('stored');
    expect(readout?.copies).toEqual(['storage']);
  });

  it('no copies kept is protected', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    vi.spyOn(indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    const { outcome, readout, facts, state, offers } = await press();
    expect(outcome).toEqual({ kind: 'protected', reason: 'no-copies-kept' });
    expect(readout?.copies).toEqual([]);
    expect(readout?.jar).toEqual([
      { moment: 'now', cookie: `respawn_id=${state['id']}` },
    ]);
    expect(facts).toEqual([
      { category: 'defence', key: 'copies-refused', value: '' },
    ]);
    expect(offers).toBeUndefined();
  });

  it('nothing kept is protected', async () => {
    cookieWrites.mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    vi.spyOn(indexedDB, 'open').mockImplementation(() => {
      throw new DOMException('refused', 'SecurityError');
    });
    const { outcome, readout, facts, state } = await press();
    expect(outcome).toEqual({ kind: 'protected', reason: 'nothing-kept' });
    expect(readout).toEqual({
      jar: [{ moment: 'now', cookie: null }],
      copies: [],
      restoredFrom: null,
    });
    expect(facts).toEqual([
      { category: 'defence', key: 'storage-refused', value: '' },
    ]);
    expect(state).toEqual({});
  });

  it('a refused cookie is inconclusive', async () => {
    cookieWrites.mockImplementation(() => undefined);
    const { outcome, facts, state, offers } = await press();
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'cookie-refused' });
    expect(facts).toEqual([]);
    expect(state).toEqual({});
    expect(offers).toBeUndefined();
  });

  it('keeps no copy of a number whose cookie was refused', async () => {
    cookieWrites.mockImplementation(() => undefined);
    const { readout } = await press();
    expect(readout?.copies).toEqual([]);
    expect(inStorage()).toBeNull();
    expect(await inDatabase()).toBeNull();
  });

  it('does not call a cookie back that never existed', async () => {
    cookieWrites.mockImplementation(() => undefined);
    const refused = await press();
    cookieWrites.mockRestore();
    const { outcome, readout } = await press(refused.state);
    expect(outcome.reason).toBe('stored');
    expect(readout?.restoredFrom).toBeNull();
  });

  it('a cookie that cannot be brought back is inconclusive', async () => {
    const first = await press();
    emptyJar();
    cookieWrites.mockImplementation(() => undefined);
    const { outcome, readout } = await press(first.state);
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'cookie-refused' });
    expect(readout?.copies).toEqual(['storage', 'database']);
    expect(inStorage()?.id).toBe(first.state['id']);
    expect((await inDatabase())?.id).toBe(first.state['id']);
  });

  it('leaves the copy alone that another tab wrote meanwhile', async () => {
    const theirs = { id: OLD, storedAt: ago(1) };
    cookieWrites.mockImplementation(() => undefined);
    const write = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key: string,
    ) {
      write.call(this, key, JSON.stringify(theirs));
    });
    const { outcome, readout } = await press();
    expect(outcome.reason).toBe('cookie-refused');
    expect(inStorage()).toEqual(theirs);
    expect(await inDatabase()).toBeNull();
    expect(readout?.copies).toEqual(['storage']);
  });

  it('ignores a malformed copy', async () => {
    for (const copy of [
      '{',
      '"text"',
      JSON.stringify({ id: OLD }),
      JSON.stringify({ id: 'short', storedAt: ago(1) }),
      JSON.stringify({ id: OLD, storedAt: 'yesterday' }),
      JSON.stringify({ id: OLD, storedAt: ago(-5) }),
    ]) {
      emptyJar();
      localStorage.setItem(KEY, copy);
      globalThis.indexedDB = new IDBFactory();
      await putInDatabase({ id: 42 });
      const { outcome, state } = await press();
      expect(outcome.reason).toBe('stored');
      expect(state['id']).not.toBe(OLD);
    }
  });

  it('deleting without a cookie changes nothing', async () => {
    const { outcome, readout, state } = await press({}, 'delete-cookie');
    expect(outcome).toEqual({ kind: 'inconclusive', reason: 'nothing-left' });
    expect(readout?.jar).toEqual([
      { moment: 'before-deletion', cookie: null },
      { moment: 'after-deletion', cookie: null },
    ]);
    expect(state).toEqual({});
  });
});
