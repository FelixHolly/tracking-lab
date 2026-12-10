import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TechniqueId } from '../techniques/technique-id';
import {
  DossierEntry,
  HeldRuns,
  TechniqueState,
  parseDossier,
  parseHeldRuns,
} from './dossier.model';

const STORAGE_KEY = 'dossier';
const HELD_RUNS_KEY = 'held-runs';

@Injectable({ providedIn: 'root' })
export class DossierStore {
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly recorded = signal<readonly DossierEntry[]>(this.restore());

  private readonly held = signal<HeldRuns>(
    parseHeldRuns(
      this.withStorage((storage) => storage.getItem(HELD_RUNS_KEY)) ?? null,
    ),
  );

  readonly entries = computed(() =>
    [...this.recorded()].sort((first, second) => first.step - second.step),
  );
  readonly heldRuns = this.held.asReadonly();
  readonly isEmpty = computed(
    () => this.recorded().length === 0 && Object.keys(this.held()).length === 0,
  );

  entryFor(id: TechniqueId): DossierEntry | undefined {
    return this.recorded().find((entry) => entry.techniqueId === id);
  }

  record(entry: DossierEntry): void {
    if (entry.outcome === 'failed') {
      return;
    }
    this.recorded.update((entries) => [
      ...entries.filter(
        (existing) => existing.techniqueId !== entry.techniqueId,
      ),
      entry,
    ]);
    this.withStorage((storage) =>
      storage.setItem(STORAGE_KEY, JSON.stringify(this.recorded())),
    );
  }

  /** Replaces what a technique keeps between runs and leaves its recorded result as it is. */
  remember(id: TechniqueId, state: TechniqueState): void {
    if (!this.entryFor(id)) {
      return;
    }
    this.recorded.update((entries) =>
      entries.map((entry) =>
        entry.techniqueId === id ? { ...entry, state } : entry,
      ),
    );
    this.withStorage((storage) =>
      storage.setItem(STORAGE_KEY, JSON.stringify(this.recorded())),
    );
  }

  heldRun(id: TechniqueId): TechniqueState | undefined {
    return this.held()[id];
  }

  holdRun(id: TechniqueId, state: TechniqueState): void {
    this.setHeld({ ...this.held(), [id]: state });
  }

  releaseRun(id: TechniqueId): void {
    this.setHeld(
      Object.fromEntries(
        Object.entries(this.held()).filter(([held]) => held !== id),
      ),
    );
  }

  clear(): void {
    this.recorded.set([]);
    this.held.set({});
    this.withStorage((storage) => storage.removeItem(STORAGE_KEY));
    this.withStorage((storage) => storage.removeItem(HELD_RUNS_KEY));
  }

  private setHeld(runs: HeldRuns): void {
    this.held.set(runs);
    this.withStorage((storage) =>
      Object.keys(runs).length > 0
        ? storage.setItem(HELD_RUNS_KEY, JSON.stringify(runs))
        : storage.removeItem(HELD_RUNS_KEY),
    );
  }

  private restore(): readonly DossierEntry[] {
    return parseDossier(
      this.withStorage((storage) => storage.getItem(STORAGE_KEY)) ?? null,
    );
  }

  // Browsers may refuse storage access outright; the dossier then lives in memory only.
  private withStorage<T>(use: (storage: Storage) => T): T | undefined {
    if (!this.inBrowser) {
      return undefined;
    }
    try {
      return use(sessionStorage);
    } catch {
      return undefined;
    }
  }
}
