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
});
