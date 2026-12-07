import { scriptedFetch } from '../testing/scripted-fetch';
import { forgetEtag } from './etag.cleanup';

describe('forgetEtag', () => {
  it('deletes the sighting for the stored token', async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetEtag({ token: 'AAAAAAAAAAAAAAAAAAAAAA' }, scripted.fetch);
    expect(scripted.calls).toEqual([
      {
        url: '/api/experiments/etag/sightings?token=AAAAAAAAAAAAAAAAAAAAAA',
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });

  it('does nothing without a token', async () => {
    const scripted = scriptedFetch([]);
    await forgetEtag({}, scripted.fetch);
    expect(scripted.calls).toEqual([]);
  });

  it('rejects when the server cannot be reached or refuses', async () => {
    await expect(
      forgetEtag(
        { token: 'A' },
        scriptedFetch([new TypeError('offline')]).fetch,
      ),
    ).rejects.toThrow();
    await expect(
      forgetEtag({ token: 'A' }, scriptedFetch([{ status: 503 }]).fetch),
    ).rejects.toThrow();
  });
});
