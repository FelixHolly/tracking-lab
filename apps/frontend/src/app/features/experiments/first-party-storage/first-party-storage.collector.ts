import { DossierFact } from '../../../core/dossier/dossier.model';
import { Collector, ExperimentResult } from '../experiment.model';

const VISITS = '/api/experiments/first-party-storage/visits';
const STORAGE_KEY = 'first-party-storage';
const LIFETIME_MS = 60 * 60 * 1000;

export interface FirstPartyStorageReadout {
  cookieId: string | null;
  setCookie: string;
  visits: number;
  storageId: string | null;
  storageVisits: number;
}

interface Visit {
  cookieId: string;
  visits: number;
  cookieSent: boolean;
  setCookie: string;
}

interface StoredNumber {
  id: string;
  storedAt: string;
  visits: number;
}

/**
 * Two places a site can keep a number in your browser. The cookie is set by the server and
 * travels with every request. The storage entry is written and read by a script on the page.
 */
export const collectFirstPartyStorage: Collector<
  FirstPartyStorageReadout
> = async ({ fetch, signal }) => {
  try {
    let visit = await countVisit(fetch, signal);
    let cookieKept = visit.cookieSent;

    // The first answer only hands out the cookie. A second request shows whether the browser kept it.
    if (!visit.cookieSent) {
      const issued = visit.cookieId;
      visit = await countVisit(fetch, signal);
      cookieKept = visit.cookieSent && visit.cookieId === issued;
    }

    const stored = countInStorage();
    return result({
      cookieId: cookieKept ? visit.cookieId : null,
      setCookie: visit.setCookie,
      visits: visit.visits,
      storageId: stored?.id ?? null,
      storageVisits: stored?.visits ?? 0,
    });
  } catch {
    return failed();
  }
};

// The browser attaches the cookie by itself. This code never sees it; the server reads it.
async function countVisit(
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<Visit> {
  const response = await fetcher(VISITS, {
    method: 'POST',
    cache: 'no-store',
    signal,
  });
  const answer: unknown = response.ok ? await response.json() : null;
  if (!isVisit(answer)) {
    throw new Error('no visit');
  }
  return answer;
}

function countInStorage(): StoredNumber | null {
  try {
    const known = readStored();
    const next: StoredNumber = {
      id: known?.id ?? randomNumber(),
      storedAt: known?.storedAt ?? new Date().toISOString(),
      visits: (known?.visits ?? 0) + 1,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return readStored();
  } catch {
    return null;
  }
}

// Storage has no expiry date of its own. A real tracker keeps its number for good; we stop using ours after an hour.
function readStored(): StoredNumber | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    return null;
  }
  try {
    const entry: unknown = JSON.parse(raw);
    if (!isStoredNumber(entry)) {
      return null;
    }
    const age = Date.now() - Date.parse(entry.storedAt);
    return age >= 0 && age < LIFETIME_MS ? entry : null;
  } catch {
    return null;
  }
}

function randomNumber(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function result(
  readout: FirstPartyStorageReadout,
): ExperimentResult<FirstPartyStorageReadout> {
  const kept: DossierFact[] = [
    ...identifier('cookie-identifier', readout.cookieId),
    ...identifier('storage-identifier', readout.storageId),
  ];
  return kept.length > 0
    ? {
        outcome: { kind: 'exposed', reason: 'recognised' },
        readout,
        facts: kept,
        state: {},
      }
    : {
        outcome: { kind: 'protected', reason: 'nothing-kept' },
        readout,
        facts: [{ category: 'defence', key: 'storage-refused', value: '' }],
        state: {},
      };
}

function identifier(
  key: 'cookie-identifier' | 'storage-identifier',
  value: string | null,
): DossierFact[] {
  return value
    ? [{ category: 'identifier', key, value: `${value.slice(0, 4)}...` }]
    : [];
}

function failed(): ExperimentResult<FirstPartyStorageReadout> {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: {},
  };
}

function isVisit(value: unknown): value is Visit {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const visit = value as Record<string, unknown>;
  return (
    typeof visit['cookieId'] === 'string' &&
    typeof visit['visits'] === 'number' &&
    typeof visit['cookieSent'] === 'boolean' &&
    typeof visit['setCookie'] === 'string'
  );
}

function isStoredNumber(value: unknown): value is StoredNumber {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const entry = value as Record<string, unknown>;
  return (
    typeof entry['id'] === 'string' &&
    typeof entry['storedAt'] === 'string' &&
    typeof entry['visits'] === 'number'
  );
}
