import { TechniqueCleanup } from '../experiment.model';

// Identical devices share one count on the server, so this tab takes off only what it sent.
export const forgetCanvasFingerprint: TechniqueCleanup = async (
  state,
  fetcher,
) => {
  const fingerprint = state['fingerprint'];
  const sightings = Number(state['sightings']);
  if (!fingerprint || !Number.isInteger(sightings) || sightings < 1) {
    return;
  }
  const response = await fetcher(
    `/api/experiments/canvas-fingerprint/sightings?fingerprint=${encodeURIComponent(fingerprint)}&sightings=${sightings}`,
    { method: 'DELETE', cache: 'no-store' },
  );
  if (!response.ok) {
    throw new Error(
      `forgetting the canvas sightings failed with status ${response.status}`,
    );
  }
};
