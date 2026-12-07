import { TestBed } from '@angular/core/testing';
import { TechniqueId } from '../techniques/technique-id';
import { DossierStore } from './dossier-store';
import { ETAG_ENTRY, REQUEST_ENTRY, seedDossier } from './dossier-testing';
import { CleanupLoader, ForgetService, TECHNIQUE_CLEANUPS } from './forget';

describe('ForgetService', () => {
  beforeEach(() => sessionStorage.clear());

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
});
