import { Injectable, InjectionToken, inject } from '@angular/core';
import { TechniqueId } from '../techniques/technique-id';
import { DossierStore } from './dossier-store';

export type CleanupLoader = () => Promise<
  (
    state: Readonly<Record<string, string>>,
    fetcher: typeof fetch,
  ) => Promise<void>
>;

export const TECHNIQUE_CLEANUPS = new InjectionToken<
  Partial<Record<TechniqueId, CleanupLoader>>
>('technique cleanups', { factory: () => ({}) });

@Injectable({ providedIn: 'root' })
export class ForgetService {
  private readonly dossier = inject(DossierStore);
  private readonly cleanups = inject(TECHNIQUE_CLEANUPS);

  /** Resolves to the techniques whose server-side cleanup did not succeed. */
  async forgetEverything(): Promise<readonly TechniqueId[]> {
    const fetcher = globalThis.fetch.bind(globalThis);
    const outcomes = await Promise.all(
      this.dossier.entries().map(async ({ techniqueId, state }) => {
        try {
          const cleanup = await this.cleanups[techniqueId]?.();
          await cleanup?.(state, fetcher);
          return null;
        } catch {
          return techniqueId;
        }
      }),
    );
    // The browser's copy goes even when the server could not be reached.
    this.dossier.clear();
    return outcomes.filter((failed) => failed !== null);
  }
}
