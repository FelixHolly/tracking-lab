import {
  Collector,
  ExperimentResult,
  TechniqueState,
} from '../experiment.model';

const RESOURCE = '/api/experiments/etag/resource';
const SIGHTINGS = '/api/experiments/etag/sightings';

export interface EtagReadout {
  token: string;
  visits: number;
  revalidated: boolean;
}

interface Sighting {
  visits: number;
  revalidated: boolean;
}

export const collectEtag: Collector<EtagReadout> = async ({
  fetch,
  state,
  signal,
}) => {
  try {
    const token = await storedToken(fetch, signal);
    let sighting = await sightingOf(token, fetch, signal);

    // A first visit has only stored the file. Asking again is what makes the browser show its copy.
    if (sighting.visits === 1) {
      const second = await storedToken(fetch, signal);
      if (second !== token) {
        return notReused(second);
      }
      sighting = await sightingOf(token, fetch, signal);
    }

    return recognised(token, sighting);
  } catch {
    return failed(state);
  }
};

/**
 * The file is served with an ETag and "no-cache", so the browser keeps a copy but asks the
 * server before each use, sending the ETag along. The body we read here is the browser's copy.
 */
async function storedToken(
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<string> {
  const response = await fetcher(RESOURCE, { cache: 'no-cache', signal });
  const body: unknown = response.ok ? await response.json() : null;
  if (!isRecord(body) || typeof body['token'] !== 'string') {
    throw new Error('no token');
  }
  return body['token'];
}

async function sightingOf(
  token: string,
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<Sighting> {
  const response = await fetcher(
    `${SIGHTINGS}?token=${encodeURIComponent(token)}`,
    {
      cache: 'no-store',
      signal,
    },
  );
  const body: unknown = response.ok ? await response.json() : null;
  if (
    !isRecord(body) ||
    typeof body['visits'] !== 'number' ||
    typeof body['revalidated'] !== 'boolean'
  ) {
    throw new Error('no sighting');
  }
  return { visits: body['visits'], revalidated: body['revalidated'] };
}

function recognised(
  token: string,
  sighting: Sighting,
): ExperimentResult<EtagReadout> {
  return {
    outcome: { kind: 'exposed', reason: 'recognised' },
    readout: { token, ...sighting },
    facts: [
      {
        category: 'identifier',
        key: 'cache-identifier',
        value: `${token.slice(0, 4)}...`,
      },
    ],
    state: { token },
  };
}

function notReused(token: string): ExperimentResult<EtagReadout> {
  return {
    outcome: { kind: 'protected', reason: 'cache-not-reused' },
    readout: { token, visits: 1, revalidated: false },
    facts: [{ category: 'defence', key: 'cache-not-reused', value: '' }],
    state: { token },
  };
}

function failed(state: TechniqueState): ExperimentResult<EtagReadout> {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
