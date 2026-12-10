import { scriptedFetch } from '../testing/scripted-fetch';
import { forgetCanvasFingerprint } from './canvas-fingerprint.cleanup';

const SIGHTINGS = '/api/experiments/canvas-fingerprint/sightings';
const PICTURE = '0123456789abcdef'.repeat(4);
const OTHER = 'fedcba9876543210'.repeat(4);
const TAB = 'T'.repeat(22);

describe('forgetCanvasFingerprint', () => {
  it("takes this tab's sightings of a picture off the server", async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetCanvasFingerprint(
      { tab: TAB, [PICTURE]: '3', recognised: PICTURE },
      scripted.fetch,
    );
    expect(scripted.calls).toEqual([
      {
        url: `${SIGHTINGS}?fingerprint=${PICTURE}&tab=${TAB}`,
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });

  it('forgets every picture this tab asked about', async () => {
    const scripted = scriptedFetch([{ status: 204 }, { status: 204 }]);
    await forgetCanvasFingerprint(
      { tab: TAB, [PICTURE]: '1', [OTHER]: '4' },
      scripted.fetch,
    );
    expect(scripted.calls.map((call) => call.url)).toEqual([
      `${SIGHTINGS}?fingerprint=${PICTURE}&tab=${TAB}`,
      `${SIGHTINGS}?fingerprint=${OTHER}&tab=${TAB}`,
    ]);
  });

  it.each([
    ['a tab that only drew', { tab: TAB }],
    ['a tab that never ran the experiment', {}],
    ['a picture without a number for the tab', { [PICTURE]: '2' }],
    [
      'a number that is no tab number',
      { tab: 'x&fingerprint=y', [PICTURE]: '2' },
    ],
    ['a key that is no picture', { tab: TAB, 'not-a-picture': '2' }],
  ])('sends nothing for %s', async (_name, state) => {
    const scripted = scriptedFetch([]);
    await forgetCanvasFingerprint(state, scripted.fetch);
    expect(scripted.calls).toEqual([]);
  });

  it('fails when the server refuses, so that the visitor is told', async () => {
    const scripted = scriptedFetch([{ status: 204 }, { status: 500 }]);
    await expect(
      forgetCanvasFingerprint(
        { tab: TAB, [PICTURE]: '1', [OTHER]: '1' },
        scripted.fetch,
      ),
    ).rejects.toThrow('500');
  });

  it('fails when the server cannot be reached', async () => {
    const scripted = scriptedFetch([new TypeError('offline')]);
    await expect(
      forgetCanvasFingerprint({ tab: TAB, [PICTURE]: '1' }, scripted.fetch),
    ).rejects.toThrow();
  });
});
