import { DossierFact } from '../../../core/dossier/dossier.model';
import { OutcomeKind } from '../../../core/techniques/technique-id';
import { Collector, ExperimentResult } from '../experiment.model';

const RUNS = '/api/experiments/link-decoration/runs';

export type DecorationVerdict =
  | 'both-arrived'
  | 'only-unknown-arrived'
  | 'only-known-arrived'
  | 'stripped'
  | 'tracker-blocked'
  | 'unclear';

export interface LinkDecorationReadout {
  verdict: DecorationVerdict;
  newsReports: number;
  shopReports: number;
}

interface Judged {
  kind: OutcomeKind;
  reason: string;
  facts: DossierFact[];
}

const FOLLOWED: DossierFact = {
  category: 'journey',
  key: 'followed-by-link',
  value: '',
};

const JUDGED: Record<DecorationVerdict, Judged> = {
  'both-arrived': { kind: 'exposed', reason: 'linked-both', facts: [FOLLOWED] },
  'only-unknown-arrived': {
    kind: 'exposed',
    reason: 'linked-unknown-only',
    facts: [
      FOLLOWED,
      { category: 'defence', key: 'known-parameter-removed', value: '' },
    ],
  },
  'only-known-arrived': {
    kind: 'exposed',
    reason: 'linked-known-only',
    facts: [FOLLOWED],
  },
  stripped: {
    kind: 'protected',
    reason: 'stripped',
    facts: [
      { category: 'defence', key: 'link-identifiers-removed', value: '' },
    ],
  },
  'tracker-blocked': {
    kind: 'protected',
    reason: 'tracker-blocked',
    facts: [{ category: 'defence', key: 'tracker-not-loaded', value: '' }],
  },
  unclear: { kind: 'inconclusive', reason: 'unclear', facts: [] },
};

/**
 * The lab's part of the trip is small: start a run, send the tab to the demo news site, and
 * read the tracker's verdict when the visitor comes back. The tracking happens on the way.
 */
export const collectLinkDecoration: Collector<LinkDecorationReadout> = async ({
  fetch,
  state,
  signal,
  locale,
  returnedRun,
}) => {
  try {
    if (returnedRun === null) {
      return await leave(fetch, signal, locale, state['run']);
    }
    // Only a trip this tab started is picked up. Any other run in the address is ignored.
    if (returnedRun !== state['run']) {
      return unclear();
    }
    return await takeResult(returnedRun, fetch, signal);
  } catch {
    return failed();
  }
};

// The answer names the first stop. The runner sends the tab there; the trip returns by itself.
async function leave(
  fetcher: typeof fetch,
  signal: AbortSignal,
  locale: string,
  abandonedRun: string | undefined,
): Promise<ExperimentResult<LinkDecorationReadout>> {
  const query = new URLSearchParams({
    lang: locale,
    ...(abandonedRun ? { previous: abandonedRun } : {}),
  });
  const response = await fetcher(`${RUNS}?${query}`, {
    method: 'POST',
    cache: 'no-store',
    signal,
  });
  const trip: unknown = response.ok ? await response.json() : null;
  if (
    !isRecord(trip) ||
    typeof trip['runId'] !== 'string' ||
    typeof trip['tripUrl'] !== 'string'
  ) {
    throw new Error('no trip');
  }
  return {
    outcome: { kind: 'inconclusive', reason: 'trip-underway' },
    readout: null,
    facts: [],
    state: { run: trip['runId'] },
    continueAt: trip['tripUrl'],
  };
}

// Asking for the result also deletes it on the server. From here on it exists in this tab only.
async function takeResult(
  runId: string,
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<ExperimentResult<LinkDecorationReadout>> {
  const response = await fetcher(`${RUNS}/${encodeURIComponent(runId)}`, {
    method: 'DELETE',
    cache: 'no-store',
    signal,
  });
  if (response.status === 404) {
    return unclear();
  }
  const result: unknown = response.ok ? await response.json() : null;
  if (
    !isRecord(result) ||
    !isVerdict(result['verdict']) ||
    typeof result['newsReports'] !== 'number' ||
    typeof result['shopReports'] !== 'number'
  ) {
    throw new Error('no result');
  }
  const judged = JUDGED[result['verdict']];
  return {
    outcome: { kind: judged.kind, reason: judged.reason },
    readout: {
      verdict: result['verdict'],
      newsReports: result['newsReports'],
      shopReports: result['shopReports'],
    },
    facts: judged.facts,
    state: {},
  };
}

function unclear(): ExperimentResult<LinkDecorationReadout> {
  return {
    outcome: { kind: 'inconclusive', reason: 'unclear' },
    readout: { verdict: 'unclear', newsReports: 0, shopReports: 0 },
    facts: [],
    state: {},
  };
}

function failed(): ExperimentResult<LinkDecorationReadout> {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: {},
  };
}

function isVerdict(value: unknown): value is DecorationVerdict {
  return typeof value === 'string' && Object.hasOwn(JUDGED, value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
