import { TestBed } from '@angular/core/testing';
import { DossierStore } from './dossier-store';
import { DossierEntry } from './dossier.model';

const entry = (overrides: Partial<DossierEntry> = {}): DossierEntry => ({
  techniqueId: 'etag',
  step: 6,
  ranAt: '2026-12-07T10:00:00.000Z',
  outcome: 'exposed',
  facts: [
    { category: 'identifier', key: 'cache-identifier', value: 'k3f9...' },
  ],
  state: { token: 'k3f9aaaaaaaaaaaaaaaaaa' },
  ...overrides,
});

const freshStore = (): DossierStore => {
  TestBed.resetTestingModule();
  return TestBed.inject(DossierStore);
};

describe('DossierStore', () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('starts empty and writes nothing', () => {
    const store = freshStore();
    expect(store.entries()).toEqual([]);
    expect(sessionStorage.length).toBe(0);
  });

  it('writes on record and replaces the entry of the same technique', () => {
    const store = freshStore();
    store.record(entry());
    store.record(entry({ ranAt: '2026-12-07T11:00:00.000Z' }));
    expect(store.entries()).toHaveLength(1);
    expect(store.entries()[0].ranAt).toBe('2026-12-07T11:00:00.000Z');
    expect(JSON.parse(sessionStorage.getItem('dossier') ?? '')).toHaveLength(1);
  });

  it('orders entries by step', () => {
    const store = freshStore();
    store.record(entry());
    store.record(
      entry({ techniqueId: 'request-data', step: 1, facts: [], state: {} }),
    );
    expect(store.entries().map((item) => item.step)).toEqual([1, 6]);
  });

  it('finds the entry of a technique', () => {
    const store = freshStore();
    store.record(entry());
    expect(store.entryFor('etag')?.step).toBe(6);
    expect(store.entryFor('request-data')).toBeUndefined();
  });

  it('does not record failed runs', () => {
    const store = freshStore();
    store.record(entry({ outcome: 'failed' }));
    expect(store.entries()).toEqual([]);
    expect(sessionStorage.length).toBe(0);
  });

  it('remembers a new state for a technique that has an entry', () => {
    const store = freshStore();
    store.record(entry());
    store.remember('etag', { token: 'changed' });
    const remembered = entry({ state: { token: 'changed' } });
    expect(store.entryFor('etag')).toEqual(remembered);
    expect(JSON.parse(sessionStorage.getItem('dossier') ?? '[]')).toEqual([
      remembered,
    ]);
  });

  it('remembers nothing for a technique that never ran', () => {
    const store = freshStore();
    store.remember('etag', { token: 'changed' });
    expect(store.entries()).toEqual([]);
    expect(sessionStorage.getItem('dossier')).toBeNull();
  });

  it('restores from storage', () => {
    freshStore().record(entry());
    expect(freshStore().entries()).toEqual([entry()]);
  });

  it('clear removes the key', () => {
    const store = freshStore();
    store.record(entry());
    store.clear();
    expect(store.entries()).toEqual([]);
    expect(sessionStorage.getItem('dossier')).toBeNull();
  });

  it('works in memory when storage throws', () => {
    const blocked = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
    const store = freshStore();
    expect(() => store.record(entry())).not.toThrow();
    expect(store.entries()).toHaveLength(1);
    expect(() => store.clear()).not.toThrow();
    expect(store.entries()).toEqual([]);
  });

  it('ignores unreadable stored text', () => {
    sessionStorage.setItem('dossier', 'not json');
    const store = freshStore();
    expect(store.entries()).toEqual([]);
    store.record(entry());
    expect(store.entries()).toHaveLength(1);
  });

  describe('held runs', () => {
    const state = { run: 'k3f9Qw2LxT0aBc8dEfGhIj' };

    it('keeps a held run for the tab', () => {
      freshStore().holdRun('third-party-cookie', state);
      const store = freshStore();
      expect(store.heldRun('third-party-cookie')).toEqual(state);
      expect(store.heldRun('etag')).toBeUndefined();
      expect(store.entries()).toEqual([]);
    });

    it('releases a held run', () => {
      const store = freshStore();
      store.holdRun('third-party-cookie', state);
      store.releaseRun('third-party-cookie');
      expect(store.heldRun('third-party-cookie')).toBeUndefined();
      expect(freshStore().heldRuns()).toEqual({});
    });

    it('clear removes entries and held runs', () => {
      const store = freshStore();
      store.record(entry());
      store.holdRun('third-party-cookie', state);
      store.clear();
      expect(store.heldRuns()).toEqual({});
      expect(sessionStorage.length).toBe(0);
    });

    it('is not empty with only a held run', () => {
      const store = freshStore();
      expect(store.isEmpty()).toBe(true);
      store.holdRun('third-party-cookie', state);
      expect(store.isEmpty()).toBe(false);
      store.releaseRun('third-party-cookie');
      store.record(entry());
      expect(store.isEmpty()).toBe(false);
    });

    it('holds runs in memory when storage throws', () => {
      const blocked = () => {
        throw new DOMException('blocked', 'SecurityError');
      };
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
      const store = freshStore();
      expect(() => store.holdRun('third-party-cookie', state)).not.toThrow();
      expect(store.heldRun('third-party-cookie')).toEqual(state);
    });
  });
});
