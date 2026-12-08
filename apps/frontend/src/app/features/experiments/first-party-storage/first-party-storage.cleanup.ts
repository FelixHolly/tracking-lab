import { TechniqueCleanup } from '../experiment.model';

// The cookie is hidden from scripts, so only the server can end it. The browser sends it along by itself.
export const forgetFirstPartyStorage: TechniqueCleanup = async (
  _state,
  fetcher,
) => {
  const response = await fetcher(
    '/api/experiments/first-party-storage/visits',
    { method: 'DELETE', cache: 'no-store' },
  );
  if (!response.ok) {
    throw new Error(
      `forgetting the cookie failed with status ${response.status}`,
    );
  }
};
