import { TechniqueCleanup } from './experiment.model';

const GONE = 404;

/** For techniques whose server record is a run: takes the run named in the state off the server. */
export function runCleanup(runsUrl: string): TechniqueCleanup {
  return async (state, fetcher) => {
    const run = state['run'];
    if (!run) {
      return;
    }
    const response = await fetcher(`${runsUrl}/${encodeURIComponent(run)}`, {
      method: 'DELETE',
      cache: 'no-store',
    });
    if (!response.ok && response.status !== GONE) {
      throw new Error(
        `forgetting the run failed with status ${response.status}`,
      );
    }
  };
}
