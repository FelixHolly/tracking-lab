import { TechniqueCleanup } from '../experiment.model';

export const forgetEtag: TechniqueCleanup = async (state, fetcher) => {
  const token = state['token'];
  if (!token) {
    return;
  }
  const response = await fetcher(
    `/api/experiments/etag/sightings?token=${encodeURIComponent(token)}`,
    { method: 'DELETE', cache: 'no-store' },
  );
  if (!response.ok) {
    throw new Error(
      `forgetting the cache identifier failed with status ${response.status}`,
    );
  }
};
