import { TechniqueId } from '../../core/techniques/technique-id';
import { ETAG_DEFINITION } from './etag/etag.definition';
import { RegistryEntry, ShownCode } from './experiment.model';

export const EXPERIMENTS: Partial<Record<TechniqueId, RegistryEntry>> = {
  etag: {
    definition: ETAG_DEFINITION,
    content: {
      en: () => import('./etag/etag.content.en').then((m) => m.ETAG_CONTENT_EN),
      de: () => import('./etag/etag.content.de').then((m) => m.ETAG_CONTENT_DE),
    },
    load: () => import('./etag/etag.module').then((m) => m.ETAG_MODULE),
    shownCode: () =>
      import('../../../generated/shown-code/etag.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
};

export function findExperiment(id: TechniqueId): RegistryEntry | undefined {
  return EXPERIMENTS[id];
}
