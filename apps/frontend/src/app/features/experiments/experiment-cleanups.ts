import { Provider } from '@angular/core';
import { CleanupLoader, TECHNIQUE_CLEANUPS } from '../../core/dossier/forget';
import { EXPERIMENTS } from './experiment-registry';

export function provideExperimentCleanups(): Provider {
  return {
    provide: TECHNIQUE_CLEANUPS,
    useFactory: () =>
      Object.fromEntries(
        Object.entries(EXPERIMENTS)
          .filter(
            ([, { definition }]) =>
              definition.disclosure.storesOnServer ||
              definition.disclosure.storesInBrowser,
          )
          .map(([id, entry]): [string, CleanupLoader] => [
            id,
            () => entry.load().then((technique) => technique.cleanup),
          ]),
      ),
  };
}
