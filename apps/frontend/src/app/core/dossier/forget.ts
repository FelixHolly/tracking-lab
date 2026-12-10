import { Injectable, InjectionToken, inject } from '@angular/core';
import { TechniqueId } from '../techniques/technique-id';
import { DossierStore } from './dossier-store';
import { RunsInFlight } from './runs-in-flight';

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
  private readonly runsInFlight = inject(RunsInFlight);

  /** Resolves to the techniques whose records, on the server or in the browser, could not be confirmed as deleted. */
  async forgetEverything(): Promise<readonly TechniqueId[]> {
    // A run that ended after this would write what the visitor has just asked to be forgotten.
    // With nothing in flight there is no wait at all, so the browser is emptied in the same instant.
    if (!this.runsInFlight.idle) {
      await this.runsInFlight.settledForForgetting();
    }
    const known = [
      ...this.dossier.entries(),
      ...Object.entries(this.dossier.heldRuns()).map(([id, state]) => ({
        techniqueId: id as TechniqueId,
        state,
      })),
    ];
    // A cookie or a count can outlive the tab that knew about it, so every technique is asked.
    const kept = [
      ...known,
      ...(Object.keys(this.cleanups) as TechniqueId[])
        .filter((id) => known.every((entry) => entry.techniqueId !== id))
        .map((techniqueId) => ({ techniqueId, state: {} })),
    ];
    // The browser's copy goes first, so that an unreachable server cannot keep it alive.
    this.dossier.clear();
    emptyBrowserStores();
    const fetcher = globalThis.fetch.bind(globalThis);
    const outcomes = await Promise.all(
      kept.map(async ({ techniqueId, state }) => {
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
    return [...new Set(outcomes.filter((failed) => failed !== null))];
  }
}

// The site keeps nothing else in these stores, so emptying them needs no technique's code.
function emptyBrowserStores(): void {
  for (const store of [() => localStorage, () => sessionStorage]) {
    try {
      store().clear();
    } catch {
      continue;
    }
  }
}

function withinTime(work: Promise<void>): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('timed out')), TIMEOUT_MS);
  });
  return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
}
