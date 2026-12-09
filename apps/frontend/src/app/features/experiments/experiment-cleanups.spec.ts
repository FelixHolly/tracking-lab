import { TestBed } from '@angular/core/testing';
import { TECHNIQUE_CLEANUPS } from '../../core/dossier/forget';
import { provideExperimentCleanups } from './experiment-cleanups';
import { EXPERIMENTS } from './experiment-registry';
import { scriptedFetch } from './testing/scripted-fetch';

describe('provideExperimentCleanups', () => {
  it('offers a cleanup for every experiment that stores anything', () => {
    TestBed.configureTestingModule({
      providers: [provideExperimentCleanups()],
    });
    expect(Object.keys(TestBed.inject(TECHNIQUE_CLEANUPS))).toEqual(
      Object.entries(EXPERIMENTS)
        .filter(
          ([, { definition }]) =>
            definition.disclosure.storesOnServer ||
            definition.disclosure.storesInBrowser,
        )
        .map(([id]) => id),
    );
    expect(TestBed.inject(TECHNIQUE_CLEANUPS)['request-data']).toBeUndefined();
  });

  it("loads the technique's own cleanup", async () => {
    TestBed.configureTestingModule({
      providers: [provideExperimentCleanups()],
    });
    const cleanup = await TestBed.inject(TECHNIQUE_CLEANUPS).etag?.();
    const scripted = scriptedFetch([{ status: 204 }]);
    await cleanup?.({ token: 'AAAAAAAAAAAAAAAAAAAAAA' }, scripted.fetch);
    expect(scripted.calls).toEqual([
      {
        url: '/api/experiments/etag/sightings?token=AAAAAAAAAAAAAAAAAAAAAA',
        method: 'DELETE',
        cache: 'no-store',
      },
    ]);
  });
});
