import { TechniqueId } from '../../core/techniques/technique-id';
import { ETAG_DEFINITION } from './etag/etag.definition';
import { RegistryEntry, ShownCode } from './experiment.model';
import { FIRST_PARTY_STORAGE_DEFINITION } from './first-party-storage/first-party-storage.definition';
import { REQUEST_DATA_DEFINITION } from './request-data/request-data.definition';
import { TRACKING_PIXEL_DEFINITION } from './tracking-pixel/tracking-pixel.definition';

export const EXPERIMENTS: Partial<Record<TechniqueId, RegistryEntry>> = {
  'request-data': {
    definition: REQUEST_DATA_DEFINITION,
    content: {
      en: () =>
        import('./request-data/request-data.content.en').then(
          (m) => m.REQUEST_DATA_CONTENT_EN,
        ),
      de: () =>
        import('./request-data/request-data.content.de').then(
          (m) => m.REQUEST_DATA_CONTENT_DE,
        ),
    },
    load: () =>
      import('./request-data/request-data.module').then(
        (m) => m.REQUEST_DATA_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/request-data.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
  'first-party-storage': {
    definition: FIRST_PARTY_STORAGE_DEFINITION,
    content: {
      en: () =>
        import('./first-party-storage/first-party-storage.content.en').then(
          (m) => m.FIRST_PARTY_STORAGE_CONTENT_EN,
        ),
      de: () =>
        import('./first-party-storage/first-party-storage.content.de').then(
          (m) => m.FIRST_PARTY_STORAGE_CONTENT_DE,
        ),
    },
    load: () =>
      import('./first-party-storage/first-party-storage.module').then(
        (m) => m.FIRST_PARTY_STORAGE_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/first-party-storage.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
  'tracking-pixel': {
    definition: TRACKING_PIXEL_DEFINITION,
    content: {
      en: () =>
        import('./tracking-pixel/tracking-pixel.content.en').then(
          (m) => m.TRACKING_PIXEL_CONTENT_EN,
        ),
      de: () =>
        import('./tracking-pixel/tracking-pixel.content.de').then(
          (m) => m.TRACKING_PIXEL_CONTENT_DE,
        ),
    },
    load: () =>
      import('./tracking-pixel/tracking-pixel.module').then(
        (m) => m.TRACKING_PIXEL_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/tracking-pixel.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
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
