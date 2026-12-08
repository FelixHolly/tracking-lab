import { scriptedFetch } from '../testing/scripted-fetch';
import { forgetFirstPartyStorage } from './first-party-storage.cleanup';

describe('forgetFirstPartyStorage', () => {
  it('deletes the visits', async () => {
    const scripted = scriptedFetch([{ status: 204 }]);
    await forgetFirstPartyStorage({}, scripted.fetch);
    expect(scripted.calls).toEqual([
      {
        url: '/api/experiments/first-party-storage/visits',
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });

  it('rejects when the server cannot be reached or refuses', async () => {
    await expect(
      forgetFirstPartyStorage(
        {},
        scriptedFetch([new TypeError('offline')]).fetch,
      ),
    ).rejects.toThrow();
    await expect(
      forgetFirstPartyStorage({}, scriptedFetch([{ status: 503 }]).fetch),
    ).rejects.toThrow();
  });
});
