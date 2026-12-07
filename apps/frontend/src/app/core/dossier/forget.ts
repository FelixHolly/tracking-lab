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

const TIMEOUT_MS = 10_000;

@Injectable({ providedIn: 'root' })
export class ForgetService {
  private readonly dossier = inject(DossierStore);
  private readonly cleanups = inject(TECHNIQUE_CLEANUPS);

  /** Resolves to the techniques whose server records could not be confirmed as deleted. */
  async forgetEverything(): Promise<readonly TechniqueId[]> {
    const entries = this.dossier.entries();
    // The browser's copy goes first, so that an unreachable server cannot keep it alive.
    this.dossier.clear();
    const fetcher = globalThis.fetch.bind(globalThis);
    const outcomes = await Promise.all(
      entries.map(async ({ techniqueId, state }) => {
        try {
          await withinTime(
            (async () => {
              const cleanup = await this.cleanups[techniqueId]?.();
              await cleanup?.(state, fetcher);
            })(),
          );
          return null;
        } catch {
          return techniqueId;
        }
      }),
    );
    return outcomes.filter((failed) => failed !== null);
  }
}

function withinTime(work: Promise<void>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('timed out')), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}
