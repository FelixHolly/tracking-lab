import { DossierFact, FactKey } from '../../../core/dossier/dossier.model';
import {
  Collector,
  ExperimentResult,
  TechniqueState,
} from '../experiment.model';

export const COOKIE = 'respawn_id';
export const COPIES = 'cookie-respawning';
const LIFETIME_MS = 60 * 60 * 1000;
const PATIENCE_MS = 1000;
const NUMBER = /^[A-Za-z0-9_-]{22}$/;

export type CopyStore = 'storage' | 'database';

export type JarMoment =
  | 'now'
  | 'on-arrival'
  | 'before-deletion'
  | 'after-deletion'
  | 'after-respawning';

export interface CookieRespawningReadout {
  /** The cookie jar as the script saw it, oldest first. Null stands for an empty jar. */
  jar: readonly { moment: JarMoment; cookie: string | null }[];
  copies: readonly CopyStore[];
  restoredFrom: CopyStore | null;
}

type Copy = { id: string; storedAt: string };

type Result = ExperimentResult<CookieRespawningReadout>;

export const collectCookieRespawning: Collector<
  CookieRespawningReadout
> = async ({ action, state }) =>
  action === 'delete-cookie' ? deleteCookie(state) : visit(state);

/**
 * What a tracker's script does on every page load. The number lives in a cookie and in two
 * other places. When the cookie is missing, the script writes it again from a copy.
 */
async function visit(state: TechniqueState): Promise<Result> {
  const onArrival = readCookie();
  const inStorage = readStorage();
  const inDatabase = await readDatabase();

  if (onArrival !== null) {
    const copy = [inStorage, inDatabase].find((kept) => kept?.id === onArrival);
    if (copy) {
      await writeCopies(copy);
    }
    const number = copy ?? remembered(state, onArrival);
    const still = shown('still-there', number, state, {
      jar: [{ moment: 'now', cookie: line(onArrival) }],
      copies: await storesWithACopy(),
      restoredFrom: null,
    });
    // Without a copy, deleting the cookie would show nothing coming back.
    return copy ? still : { ...still, offers: undefined };
  }

  const copy = inStorage ?? inDatabase;
  if (copy) {
    writeCookie(copy.id, secondsLeft(copy));
    await writeCopies(copy);
    if (readCookie() !== copy.id) {
      return cookieRefused(await storesWithACopy());
    }
    return shown(
      'respawned',
      copy,
      { ...copy, proven: 'true' },
      {
        jar: [
          { moment: 'before-deletion', cookie: line(copy.id) },
          { moment: 'after-deletion', cookie: null },
          { moment: 'after-respawning', cookie: line(copy.id) },
        ],
        copies: await storesWithACopy(),
        restoredFrom: inStorage ? 'storage' : 'database',
      },
    );
  }

  const fresh: Copy = {
    id: randomNumber(),
    storedAt: new Date().toISOString(),
  };
  writeCookie(fresh.id, LIFETIME_MS / 1000);
  await writeCopies(fresh);
  const cookieKept = readCookie() === fresh.id;
  const copies = await storesWithACopy();

  if (!cookieKept) {
    if (copies.length === 0) {
      return stopped(
        'nothing-kept',
        'storage-refused',
        {},
        {
          jar: [{ moment: 'now', cookie: null }],
          copies,
          restoredFrom: null,
        },
      );
    }
    // A copy left behind would later "bring back" a cookie that never existed.
    await eraseCopiesOf(fresh.id);
    return cookieRefused(await storesWithACopy());
  }
  const now = { moment: 'now', cookie: line(fresh.id) } as const;
  if (copies.length === 0) {
    return stopped('no-copies-kept', 'copies-refused', fresh, {
      jar: [now],
      copies,
      restoredFrom: null,
    });
  }
  if (hadANumber(state)) {
    return {
      ...stopped('every-copy-gone', 'all-copies-removed', fresh, {
        jar: [{ moment: 'on-arrival', cookie: null }, now],
        copies,
        restoredFrom: null,
      }),
      offers: 'delete-cookie',
    };
  }
  return shown('stored', fresh, state, {
    jar: [now],
    copies,
    restoredFrom: null,
  });
}

/** What "delete cookies" does. The copies are not cookies, so they stay. */
async function deleteCookie(state: TechniqueState): Promise<Result> {
  const before = readCookie();
  writeCookie('', 0);
  const readout: CookieRespawningReadout = {
    jar: [
      { moment: 'before-deletion', cookie: lineOrNull(before) },
      { moment: 'after-deletion', cookie: lineOrNull(readCookie()) },
    ],
    copies: await storesWithACopy(),
    restoredFrom: null,
  };
  if (readout.copies.length === 0) {
    return {
      outcome: { kind: 'inconclusive', reason: 'nothing-left' },
      readout,
      facts: [],
      state: {},
    };
  }
  const id = before ?? state['id'];
  return id
    ? shown('cookie-deleted', remembered(state, id), state, readout)
    : {
        outcome: { kind: 'inconclusive', reason: 'cookie-deleted' },
        readout,
        facts: [],
        state,
      };
}

function readCookie(): string | null {
  const entry = document.cookie
    .split('; ')
    .find((candidate) => candidate.startsWith(`${COOKIE}=`));
  return entry ? entry.slice(COOKIE.length + 1) : null;
}

function writeCookie(id: string, seconds: number): void {
  document.cookie = `${COOKIE}=${id}; Path=/; Max-Age=${seconds}; Secure; SameSite=Strict`;
}

function readStorage(): Copy | null {
  try {
    return valid(JSON.parse(localStorage.getItem(COPIES) ?? 'null'));
  } catch {
    return null;
  }
}

async function readDatabase(): Promise<Copy | null> {
  try {
    const database = await openDatabase();
    try {
      return valid(
        await answer(
          database.transaction('kept').objectStore('kept').get('id'),
        ),
      );
    } finally {
      database.close();
    }
  } catch {
    return null;
  }
}

async function writeCopies(copy: Copy): Promise<void> {
  try {
    localStorage.setItem(COPIES, JSON.stringify(copy));
  } catch {
    // This browser keeps no storage for the site. The database may still take the copy.
  }
  try {
    const database = await openDatabase();
    try {
      await answer(
        database
          .transaction('kept', 'readwrite')
          .objectStore('kept')
          .put(copy, 'id'),
      );
    } finally {
      database.close();
    }
  } catch {
    // No database either.
  }
}

// Only this number's copies: another tab may have written its own in the same moment.
async function eraseCopiesOf(id: string): Promise<void> {
  try {
    if (readStorage()?.id === id) {
      localStorage.removeItem(COPIES);
    }
  } catch {
    // No storage, no copy.
  }
  try {
    const database = await openDatabase();
    try {
      const kept = database
        .transaction('kept', 'readwrite')
        .objectStore('kept');
      if (valid(await answer(kept.get('id')))?.id === id) {
        await answer(kept.delete('id'));
      }
    } finally {
      database.close();
    }
  } catch {
    // No database, no copy.
  }
}

async function storesWithACopy(): Promise<CopyStore[]> {
  return [
    ...(readStorage() ? (['storage'] as const) : []),
    ...((await readDatabase()) ? (['database'] as const) : []),
  ];
}

// An open connection would block deleting the database, so every caller closes it again.
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(COPIES, 1);
    let waiting = true;
    const timer = setTimeout(() => {
      waiting = false;
      reject(new Error('the database did not answer'));
    }, PATIENCE_MS);
    request.onupgradeneeded = () => request.result.createObjectStore('kept');
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      const database = request.result;
      // Another tab that wants to delete the database must not have to wait for this one.
      database.onversionchange = () => database.close();
      if (waiting) {
        resolve(database);
      } else {
        database.close();
      }
    };
  });
}

function answer<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// The stores have no expiry date of their own. A real tracker keeps its copies for good;
// we stop using ours after an hour.
function valid(value: unknown): Copy | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const { id, storedAt } = value as Record<string, unknown>;
  if (
    typeof id !== 'string' ||
    !NUMBER.test(id) ||
    typeof storedAt !== 'string'
  ) {
    return null;
  }
  const age = Date.now() - Date.parse(storedAt);
  return age >= 0 && age <= LIFETIME_MS - 1000 ? { id, storedAt } : null;
}

// A cookie brought back gets only the time that is left of its first hour.
function secondsLeft(copy: Copy): number {
  const ends = Date.parse(copy.storedAt) + LIFETIME_MS;
  return Math.max(0, Math.floor((ends - Date.now()) / 1000));
}

function randomNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function line(id: string): string {
  return `${COOKIE}=${id}`;
}

function lineOrNull(id: string | null): string | null {
  return id === null ? null : line(id);
}

function remembered(state: TechniqueState, id: string): Copy {
  return {
    id,
    storedAt:
      state['id'] === id && state['storedAt']
        ? state['storedAt']
        : new Date().toISOString(),
  };
}

function hadANumber(state: TechniqueState): boolean {
  return valid({ id: state['id'], storedAt: state['storedAt'] }) !== null;
}

// Storing and deleting prove nothing by themselves. Once the cookie has come back, that stays shown.
function shown(
  reason: 'stored' | 'still-there' | 'cookie-deleted' | 'respawned',
  number: Copy,
  state: TechniqueState,
  readout: CookieRespawningReadout,
): Result {
  const proven = state['proven'] === 'true' && state['id'] === number.id;
  const fact: DossierFact = {
    category: 'identifier',
    key: 'respawned-identifier',
    value: `${number.id.slice(0, 4)}...`,
  };
  return {
    outcome: { kind: proven ? 'exposed' : 'inconclusive', reason },
    readout,
    facts: proven ? [fact] : [],
    state: { ...number, ...(proven ? { proven: 'true' } : {}) },
    ...(reason === 'cookie-deleted' ? {} : { offers: 'delete-cookie' }),
  };
}

function stopped(
  reason: 'every-copy-gone' | 'no-copies-kept' | 'nothing-kept',
  key: FactKey,
  state: TechniqueState,
  readout: CookieRespawningReadout,
): Result {
  return {
    outcome: { kind: 'protected', reason },
    readout,
    facts: [{ category: 'defence', key, value: '' }],
    state,
  };
}

function cookieRefused(copies: readonly CopyStore[]): Result {
  return {
    outcome: { kind: 'inconclusive', reason: 'cookie-refused' },
    readout: {
      jar: [{ moment: 'now', cookie: null }],
      copies,
      restoredFrom: null,
    },
    facts: [],
    state: {},
  };
}
