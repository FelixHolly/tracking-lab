import { TechniqueCleanup } from '../experiment.model';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const PICTURE = /^[0-9a-f]{64}$/;
const TAB = /^[A-Za-z0-9_-]{22}$/;

// Identical devices share one count on the server, so this tab takes off only what it sent.
export const forgetCanvasFingerprint: TechniqueCleanup = async (
  state,
  fetcher,
) => {
  const tab = state['tab'] ?? '';
  if (!TAB.test(tab)) {
    return;
  }
  const answers = await Promise.all(
    Object.keys(state)
      .filter((key) => PICTURE.test(key))
      .map((fingerprint) =>
        fetcher(`${SIGHTINGS}?fingerprint=${fingerprint}&tab=${tab}`, {
          method: 'DELETE',
          cache: 'no-store',
        }),
      ),
  );
  const refused = answers.find((response) => !response.ok);
  if (refused) {
    throw new Error(
      `forgetting the canvas sightings failed with status ${refused.status}`,
    );
  }
};
