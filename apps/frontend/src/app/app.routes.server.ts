import { RenderMode, ServerRoute } from '@angular/ssr';
import { LOCALES } from './core/i18n/locale';

const everyLocale = async () => LOCALES.map((lang) => ({ lang }));

export const serverRoutes: ServerRoute[] = [
  {
    path: ':lang/not-found',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
  {
    path: ':lang/**',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => [],
  },
  { path: '**', renderMode: RenderMode.Prerender },
];
