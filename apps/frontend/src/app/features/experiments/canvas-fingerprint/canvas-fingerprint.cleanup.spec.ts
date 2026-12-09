import { TechniqueState } from '../experiment.model';
import { scriptedFetch } from '../testing/scripted-fetch';
import { forgetCanvasFingerprint } from './canvas-fingerprint.cleanup';

const FINGERPRINT = '0123456789abcdef'.repeat(4);

describe('forgetCanvasFingerprint', () => {
  it("subtracts this tab's sightings", async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetCanvasFingerprint(
      { fingerprint: FINGERPRINT, sightings: '3' },
      scripted.fetch,
    );
    expect(scripted.calls).toEqual([
      {
        url: `/api/experiments/canvas-fingerprint/sightings?fingerprint=${FINGERPRINT}&sightings=3`,
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });

  it.each<TechniqueState>([
    {},
    { fingerprint: FINGERPRINT },
    { fingerprint: FINGERPRINT, sightings: '0' },
    { fingerprint: FINGERPRINT, sightings: 'many' },
    { sightings: '2' },
  ])('makes no request when nothing was sent (%j)', async (state) => {
    const scripted = scriptedFetch([]);
    await forgetCanvasFingerprint(state, scripted.fetch);
    expect(scripted.calls).toEqual([]);
  });

  it('throws when the server refuses', async () => {
    const scripted = scriptedFetch([{ status: 500 }]);
    await expect(
      forgetCanvasFingerprint(
        { fingerprint: FINGERPRINT, sightings: '1' },
        scripted.fetch,
      ),
    ).rejects.toThrow('status 500');
  });
});
