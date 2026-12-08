import { runCleanup } from './run-cleanup';
import { scriptedFetch } from './testing/scripted-fetch';

const RUNS = '/api/experiments/tracking-pixel/runs';
const RUN = 'k3f9Qw2LxT0aBc8dEfGhIj';

describe('runCleanup', () => {
  it('deletes the run named in the state', async () => {
    const scripted = scriptedFetch([{ status: 200, body: {} }]);
    await runCleanup(RUNS)({ run: RUN }, scripted.fetch);
    expect(scripted.calls).toEqual([
      { url: `${RUNS}/${RUN}`, method: 'DELETE', cache: 'no-store' },
    ]);
  });

  it('does nothing without a run', async () => {
    const scripted = scriptedFetch([]);
    await runCleanup(RUNS)({}, scripted.fetch);
    expect(scripted.calls).toEqual([]);
  });

  it('treats a run the server no longer knows as done', async () => {
    const scripted = scriptedFetch([{ status: 404 }]);
    await expect(
      runCleanup(RUNS)({ run: RUN }, scripted.fetch),
    ).resolves.toBeUndefined();
  });

  it.each([{ status: 500 }, { status: 429 }, new Error('offline')])(
    'throws when the server does not confirm',
    async (reply) => {
      const scripted = scriptedFetch([reply]);
      await expect(
        runCleanup(RUNS)({ run: RUN }, scripted.fetch),
      ).rejects.toThrow();
    },
  );
});
