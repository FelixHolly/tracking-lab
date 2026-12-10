import { TechniqueState } from '../experiment.model';
import { scriptedFetch } from '../testing/scripted-fetch';
import { forgetCanvasFingerprint } from './canvas-fingerprint.cleanup';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const PICTURE = '0123456789abcdef'.repeat(4);
const OTHER = 'fedcba9876543210'.repeat(4);
const SINCE = 1796810400000;

describe('forgetCanvasFingerprint', () => {
  it("subtracts this tab's sightings from the count they belong to", async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetCanvasFingerprint(
      { [`${PICTURE}@${SINCE}`]: '3', recognised: PICTURE },
      scripted.fetch,
    );
    expect(scripted.calls).toEqual([
      {
        url: `${SIGHTINGS}?fingerprint=${PICTURE}&since=${SINCE}&sightings=3`,
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });

  it('leaves a sighting alone that the server may never have counted', async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetCanvasFingerprint(
      {
        [`${PICTURE}@${SINCE}`]: '1',
        unanswered: `${PICTURE}@${SINCE + 5}@2`,
      },
      scripted.fetch,
    );
    expect(scripted.calls.map((call) => call.url)).toEqual([
      `${SIGHTINGS}?fingerprint=${PICTURE}&since=${SINCE}&sightings=1`,
    ]);
  });

  it('forgets every picture and every count this tab sent to', async () => {
    const scripted = scriptedFetch([
      { status: 204 },
      { status: 204 },
      { status: 204 },
    ]);
    await forgetCanvasFingerprint(
      {
        [`${PICTURE}@${SINCE}`]: '1',
        [`${PICTURE}@${SINCE + 1}`]: '2',
        [`${OTHER}@${SINCE}`]: '4',
      },
      scripted.fetch,
    );
    expect(scripted.calls.map((call) => call.url).sort()).toEqual(
      [
        `${SIGHTINGS}?fingerprint=${PICTURE}&since=${SINCE}&sightings=1`,
        `${SIGHTINGS}?fingerprint=${PICTURE}&since=${SINCE + 1}&sightings=2`,
        `${SIGHTINGS}?fingerprint=${OTHER}&since=${SINCE}&sightings=4`,
      ].sort(),
    );
  });

  it.each<TechniqueState>([
    {},
    { recognised: PICTURE },
    { [`${PICTURE}@${SINCE}`]: '0' },
    { [`${PICTURE}@${SINCE}`]: 'many' },
    { [`${PICTURE}@soon`]: '2' },
    { [`short@${SINCE}`]: '2' },
  ])('makes no request when nothing was sent (%j)', async (state) => {
    const scripted = scriptedFetch([]);
    await forgetCanvasFingerprint(state, scripted.fetch);
    expect(scripted.calls).toEqual([]);
  });

  it('throws when the server refuses one of them', async () => {
    const scripted = scriptedFetch([{ status: 204 }, { status: 500 }]);
    await expect(
      forgetCanvasFingerprint(
        { [`${PICTURE}@${SINCE}`]: '1', [`${OTHER}@${SINCE}`]: '1' },
        scripted.fetch,
      ),
    ).rejects.toThrow('status 500');
  });
});
