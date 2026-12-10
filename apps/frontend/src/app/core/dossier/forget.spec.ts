import { TestBed } from '@angular/core/testing';
import { TechniqueId } from '../techniques/technique-id';
import { DossierStore } from './dossier-store';
import { ETAG_ENTRY, REQUEST_ENTRY, seedDossier } from './dossier-testing';
import { CleanupLoader, ForgetService, TECHNIQUE_CLEANUPS } from './forget';
import { RunsInFlight } from './runs-in-flight';

describe('ForgetService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
  });

  function setUp(cleanups: Partial<Record<TechniqueId, CleanupLoader>>) {
    TestBed.configureTestingModule({
      providers: [{ provide: TECHNIQUE_CLEANUPS, useValue: cleanups }],
    });
    return {
      service: TestBed.inject(ForgetService),
      dossier: TestBed.inject(DossierStore),
    };
  }

  it('calls each technique cleanup with its state', async () => {
    seedDossier(REQUEST_ENTRY, ETAG_ENTRY);
    const seen: Record<string, unknown> = {};
    const { service } = setUp({
      'request-data': async () => async (state, fetcher) => {
        seen['request-data'] = state;
        expect(typeof fetcher).toBe('function');
      },
      etag: async () => async (state) => {
        seen['etag'] = state;
      },
    });
    expect(await service.forgetEverything()).toEqual([]);
    expect(seen).toEqual({ 'request-data': {}, etag: ETAG_ENTRY.state });
  });

  it('waits for a run in flight, so that nothing is written after forgetting', async () => {
    seedDossier(ETAG_ENTRY);
    const seen: unknown[] = [];
    const { service, dossier } = setUp({
      etag: async () => async (state) => {
        seen.push(state);
      },
    });
    let finish!: () => void;
    const run = new Promise<void>((done) => (finish = done)).then(() =>
      dossier.record({ ...ETAG_ENTRY, state: { token: 'written-late' } }),
    );
    TestBed.inject(RunsInFlight).track(run);

    const forgetting = service.forgetEverything();
    await new Promise((done) => setTimeout(done));
    expect(seen).toEqual([]);
    expect(dossier.entries().length).toBe(1);

    finish();
    expect(await forgetting).toEqual([]);
    expect(seen).toEqual([{ token: 'written-late' }]);
    expect(dossier.entries()).toEqual([]);
  });

  it('forgets all the same when a run in flight fails', async () => {
    seedDossier(ETAG_ENTRY);
    const { service, dossier } = setUp({
      etag: async () => async () => undefined,
    });
    const failing = Promise.reject(new Error('broken run'));
    failing.catch(() => undefined);
    TestBed.inject(RunsInFlight).track(failing);
    expect(await service.forgetEverything()).toEqual([]);
    expect(dossier.entries()).toEqual([]);
  });

  it('clears the dossier afterwards', async () => {
    seedDossier(ETAG_ENTRY);
    const { service, dossier } = setUp({
      etag: async () => async () => undefined,
    });
    await service.forgetEverything();
    expect(dossier.entries()).toEqual([]);
    expect(sessionStorage.getItem('dossier')).toBeNull();
  });

  it('still clears when a cleanup fails and reports the technique', async () => {
    seedDossier(REQUEST_ENTRY, ETAG_ENTRY);
    const { service, dossier } = setUp({
      'request-data': async () => async () => undefined,
      etag: async () => async () => {
        throw new Error('server unreachable');
      },
    });
    expect(await service.forgetEverything()).toEqual(['etag']);
    expect(dossier.entries()).toEqual([]);
  });

  it('reports a cleanup that cannot be loaded', async () => {
    seedDossier(ETAG_ENTRY);
    const { service, dossier } = setUp({
      etag: async () => {
        throw new Error('offline');
      },
    });
    expect(await service.forgetEverything()).toEqual(['etag']);
    expect(dossier.entries()).toEqual([]);
  });

  it('clears the browser at once and gives up on a server that never answers', async () => {
    seedDossier(ETAG_ENTRY);
    const { service, dossier } = setUp({
      etag: async () => () => new Promise(() => undefined),
    });
    vi.useFakeTimers();
    try {
      const forgetting = service.forgetEverything();
      expect(dossier.entries()).toEqual([]);
      expect(sessionStorage.getItem('dossier')).toBeNull();
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await forgetting).toEqual(['etag']);
    } finally {
      vi.useRealTimers();
    }
  });

  it('skips techniques without a cleanup', async () => {
    seedDossier(REQUEST_ENTRY);
    const { service, dossier } = setUp({});
    expect(await service.forgetEverything()).toEqual([]);
    expect(dossier.entries()).toEqual([]);
  });

  it('cleans up a held run with its own state', async () => {
    const held = { run: 'k3f9Qw2LxT0aBc8dEfGhIj' };
    const seen: unknown[] = [];
    const { service, dossier } = setUp({
      'third-party-cookie': async () => async (state) => {
        seen.push(state);
      },
    });
    dossier.holdRun('third-party-cookie', held);
    expect(await service.forgetEverything()).toEqual([]);
    expect(seen).toEqual([held]);
    expect(dossier.heldRuns()).toEqual({});
  });

  it('empties both browser stores, also when every cleanup fails', async () => {
    seedDossier(ETAG_ENTRY);
    localStorage.setItem('first-party-storage', '{"id":"x"}');
    sessionStorage.setItem('something-else', 'x');
    const { service } = setUp({
      etag: async () => {
        throw new Error('offline');
      },
    });
    expect(await service.forgetEverything()).toEqual(['etag']);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it('names a technique once when its entry and its held run both fail', async () => {
    seedDossier({ ...ETAG_ENTRY, techniqueId: 'third-party-cookie', step: 4 });
    const { service, dossier } = setUp({
      'third-party-cookie': async () => async () => {
        throw new Error('server unreachable');
      },
    });
    dossier.holdRun('third-party-cookie', { run: 'k3f9Qw2LxT0aBc8dEfGhIj' });
    expect(await service.forgetEverything()).toEqual(['third-party-cookie']);
  });

  it('survives a browser that refuses to clear its stores', async () => {
    seedDossier(ETAG_ENTRY);
    const { service } = setUp({ etag: async () => async () => undefined });
    const refuse = vi
      .spyOn(Storage.prototype, 'clear')
      .mockImplementation(() => {
        throw new DOMException('blocked', 'SecurityError');
      });
    try {
      expect(await service.forgetEverything()).toEqual([]);
    } finally {
      refuse.mockRestore();
    }
  });

  it('also asks techniques that left no entry in this tab', async () => {
    const asked: unknown[] = [];
    const { service } = setUp({
      'first-party-storage': async () => async (state) => {
        asked.push(state);
      },
    });
    expect(await service.forgetEverything()).toEqual([]);
    expect(asked).toEqual([{}]);
  });
});
