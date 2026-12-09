import { TechniqueCleanup } from '../experiment.model';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const COUNT = /^([0-9a-f]{64})@(\d+)$/;

// Identical devices share one count on the server, so this tab takes off only what it sent.
export const forgetCanvasFingerprint: TechniqueCleanup = async (
  state,
  fetcher,
) => {
  const sent = Object.entries(state).flatMap(([count, value]) => {
    const [, fingerprint, since] = COUNT.exec(count) ?? [];
    const sightings = Number(value);
    return fingerprint && Number.isInteger(sightings) && sightings > 0
      ? [{ fingerprint, since, sightings }]
      : [];
  });
  const answers = await Promise.all(
    sent.map(({ fingerprint, since, sightings }) =>
      fetcher(
        `${SIGHTINGS}?fingerprint=${fingerprint}&since=${since}&sightings=${sightings}`,
        { method: 'DELETE', cache: 'no-store' },
      ),
    ),
  );
  const refused = answers.find((response) => !response.ok);
  if (refused) {
    throw new Error(
      `forgetting the canvas sightings failed with status ${refused.status}`,
    );
  }
};
