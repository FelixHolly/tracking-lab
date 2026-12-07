import { isPlatformBrowser } from '@angular/common';
import {
  Injectable,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TechniqueId } from '../techniques/technique-id';
import { DossierEntry, parseDossier } from './dossier.model';

const STORAGE_KEY = 'dossier';

@Injectable({ providedIn: 'root' })
export class DossierStore {
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly recorded = signal<readonly DossierEntry[]>(this.restore());

  readonly entries = computed(() =>
    [...this.recorded()].sort((first, second) => first.step - second.step),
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

  clear(): void {
    this.recorded.set([]);
    this.withStorage((storage) => storage.removeItem(STORAGE_KEY));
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
