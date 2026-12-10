import { RenderMode, ServerRoute } from '@angular/ssr';
import { LOCALES } from './core/i18n/locale';
import { EXPERIMENTS } from './features/experiments/experiment-registry';

const everyLocale = async () => LOCALES.map((lang) => ({ lang }));

const everyExperiment = async () =>
  LOCALES.flatMap((lang) =>
    Object.keys(EXPERIMENTS).map((technique) => ({ lang, technique })),
  );

export const serverRoutes: ServerRoute[] = [
  {
    path: ':lang',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
  {
    path: ':lang/dossier',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
  {
    path: ':lang/lab',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
  {
    path: ':lang/lab/:technique',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyExperiment,
  },
  {
    path: ':lang/about',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
  {
    path: ':lang/privacy',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: everyLocale,
  },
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
