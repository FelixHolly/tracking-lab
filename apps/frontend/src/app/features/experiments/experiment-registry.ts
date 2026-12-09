import { TechniqueId } from '../../core/techniques/technique-id';
import { CANVAS_FINGERPRINT_DEFINITION } from './canvas-fingerprint/canvas-fingerprint.definition';
import { COOKIE_RESPAWNING_DEFINITION } from './cookie-respawning/cookie-respawning.definition';
import { ETAG_DEFINITION } from './etag/etag.definition';
import { RegistryEntry, ShownCode } from './experiment.model';
import { FIRST_PARTY_STORAGE_DEFINITION } from './first-party-storage/first-party-storage.definition';
import { LINK_DECORATION_DEFINITION } from './link-decoration/link-decoration.definition';
import { REQUEST_DATA_DEFINITION } from './request-data/request-data.definition';
import { THIRD_PARTY_COOKIE_DEFINITION } from './third-party-cookie/third-party-cookie.definition';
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
  'third-party-cookie': {
    definition: THIRD_PARTY_COOKIE_DEFINITION,
    content: {
      en: () =>
        import('./third-party-cookie/third-party-cookie.content.en').then(
          (m) => m.THIRD_PARTY_COOKIE_CONTENT_EN,
        ),
      de: () =>
        import('./third-party-cookie/third-party-cookie.content.de').then(
          (m) => m.THIRD_PARTY_COOKIE_CONTENT_DE,
        ),
    },
    load: () =>
      import('./third-party-cookie/third-party-cookie.module').then(
        (m) => m.THIRD_PARTY_COOKIE_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/third-party-cookie.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
  'link-decoration': {
    definition: LINK_DECORATION_DEFINITION,
    content: {
      en: () =>
        import('./link-decoration/link-decoration.content.en').then(
          (m) => m.LINK_DECORATION_CONTENT_EN,
        ),
      de: () =>
        import('./link-decoration/link-decoration.content.de').then(
          (m) => m.LINK_DECORATION_CONTENT_DE,
        ),
    },
    load: () =>
      import('./link-decoration/link-decoration.module').then(
        (m) => m.LINK_DECORATION_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/link-decoration.json').then(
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
  'cookie-respawning': {
    definition: COOKIE_RESPAWNING_DEFINITION,
    content: {
      en: () =>
        import('./cookie-respawning/cookie-respawning.content.en').then(
          (m) => m.COOKIE_RESPAWNING_CONTENT_EN,
        ),
      de: () =>
        import('./cookie-respawning/cookie-respawning.content.de').then(
          (m) => m.COOKIE_RESPAWNING_CONTENT_DE,
        ),
    },
    load: () =>
      import('./cookie-respawning/cookie-respawning.module').then(
        (m) => m.COOKIE_RESPAWNING_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/cookie-respawning.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
  'canvas-fingerprint': {
    definition: CANVAS_FINGERPRINT_DEFINITION,
    content: {
      en: () =>
        import('./canvas-fingerprint/canvas-fingerprint.content.en').then(
          (m) => m.CANVAS_FINGERPRINT_CONTENT_EN,
        ),
      de: () =>
        import('./canvas-fingerprint/canvas-fingerprint.content.de').then(
          (m) => m.CANVAS_FINGERPRINT_CONTENT_DE,
        ),
    },
    load: () =>
      import('./canvas-fingerprint/canvas-fingerprint.module').then(
        (m) => m.CANVAS_FINGERPRINT_MODULE,
      ),
    shownCode: () =>
      import('../../../generated/shown-code/canvas-fingerprint.json').then(
        (m) => m.default as ShownCode[],
      ),
  },
};

export function findExperiment(id: TechniqueId): RegistryEntry | undefined {
  return EXPERIMENTS[id];
}
