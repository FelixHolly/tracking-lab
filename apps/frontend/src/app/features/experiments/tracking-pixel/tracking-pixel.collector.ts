import { DossierFact } from '../../../core/dossier/dossier.model';
import { Collector, ExperimentResult } from '../experiment.model';

const RUNS = '/api/experiments/tracking-pixel/runs';

export interface TrackingPixelReadout {
  requests: number;
  seenOn: string | null;
  firstSeenAt: string | null;
  sameAddress: boolean;
  sameBrowser: boolean;
  cookieReturned: boolean;
}

interface Run {
  runId: string;
  pixelUrl: string;
}

/**
 * This page asks another site, our demo tracker, for an image nobody can see. The image does
 * not matter. The request for it does: it tells the tracker that you are here.
 */
export const collectTrackingPixel: Collector<TrackingPixelReadout> = async ({
  fetch,
  signal,
}) => {
  let run: Run | undefined;
  try {
    run = await startRun(fetch, signal);

    // Twice: the first answer may set the tracker's cookie, the second request shows whether it stuck.
    // A page fetches one image address only once, so the two addresses differ in a counter.
    const first = await loadImage(`${run.pixelUrl}&n=1`, signal);
    const second = await loadImage(`${run.pixelUrl}&n=2`, signal);

    const noted = await takeResult(run.runId, fetch, signal);
    return result(noted, first || second);
  } catch {
    if (run) {
      await discard(run.runId, fetch);
    }
    return failed();
  }
};

function loadImage(url: string, signal: AbortSignal): Promise<boolean> {
  return new Promise((done) => {
    if (signal.aborted) {
      done(false);
      return;
    }
    const image = new Image();
    image.onload = () => done(true);
    image.onerror = () => done(false);
    signal.addEventListener('abort', () => done(false), { once: true });
    image.src = url;
  });
}

// Something went wrong after the run began: the tracker's note must not stay behind on the server.
async function discard(runId: string, fetcher: typeof fetch): Promise<void> {
  try {
    await fetcher(`${RUNS}/${encodeURIComponent(runId)}`, {
      method: 'DELETE',
      cache: 'no-store',
    });
  } catch {
    return;
  }
}

async function startRun(
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<Run> {
  const response = await fetcher(RUNS, {
    method: 'POST',
    cache: 'no-store',
    signal,
  });
  const run: unknown = response.ok ? await response.json() : null;
  if (
    !isRecord(run) ||
    typeof run['runId'] !== 'string' ||
    typeof run['pixelUrl'] !== 'string'
  ) {
    throw new Error('no run');
  }
  return { runId: run['runId'], pixelUrl: run['pixelUrl'] };
}

// Asking for the result also deletes it on the server. From here on it exists in this tab only.
async function takeResult(
  runId: string,
  fetcher: typeof fetch,
  signal: AbortSignal,
): Promise<TrackingPixelReadout> {
  const response = await fetcher(`${RUNS}/${encodeURIComponent(runId)}`, {
    method: 'DELETE',
    cache: 'no-store',
    signal,
  });
  const noted: unknown = response.ok ? await response.json() : null;
  if (
    !isRecord(noted) ||
    typeof noted['requests'] !== 'number' ||
    typeof noted['sameAddress'] !== 'boolean' ||
    typeof noted['sameBrowser'] !== 'boolean' ||
    typeof noted['cookieReturned'] !== 'boolean'
  ) {
    throw new Error('no result');
  }
  return {
    requests: noted['requests'],
    seenOn: typeof noted['seenOn'] === 'string' ? noted['seenOn'] : null,
    firstSeenAt:
      typeof noted['firstSeenAt'] === 'string' ? noted['firstSeenAt'] : null,
    sameAddress: noted['sameAddress'],
    sameBrowser: noted['sameBrowser'],
    cookieReturned: noted['cookieReturned'],
  };
}

function result(
  readout: TrackingPixelReadout,
  anImageLoaded: boolean,
): ExperimentResult<TrackingPixelReadout> {
  if (readout.requests === 0) {
    return anImageLoaded
      ? outcome('inconclusive', 'not-attributed', readout, [])
      : outcome('protected', 'blocked', readout, [
          { category: 'defence', key: 'pixel-blocked', value: '' },
        ]);
  }
  const seen: DossierFact = {
    category: 'journey',
    key: 'seen-by-tracker',
    value: '',
  };
  return readout.cookieReturned
    ? outcome('exposed', 'seen-with-cookie', readout, [
        seen,
        { category: 'identifier', key: 'tracker-cookie-kept', value: '' },
      ])
    : outcome('exposed', 'seen-without-cookie', readout, [
        seen,
        { category: 'defence', key: 'tracker-cookie-refused', value: '' },
      ]);
}

function outcome(
  kind: 'exposed' | 'protected' | 'inconclusive',
  reason: string,
  readout: TrackingPixelReadout,
  facts: DossierFact[],
): ExperimentResult<TrackingPixelReadout> {
  return { outcome: { kind, reason }, readout, facts, state: {} };
}

function failed(): ExperimentResult<TrackingPixelReadout> {
  return {
    outcome: { kind: 'failed', reason: 'request-failed' },
    readout: null,
    facts: [],
    state: {},
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
