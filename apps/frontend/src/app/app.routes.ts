import { CanMatchFn, Route } from '@angular/router';
import { isLocale } from './core/i18n/locale';

const isLocaleSegment: CanMatchFn = (_route, segments) =>
  isLocale(segments[0]?.path ?? '');

const notFound = () =>
  import('./core/not-found/not-found').then((m) => m.NotFound);

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },
  {
    path: ':lang',
    canMatch: [isLocaleSegment],
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/experiments/experiments.routes').then(
            (m) => m.experimentsRoutes,
          ),
      },
      {
        path: 'dossier',
        loadChildren: () =>
          import('./features/dossier/dossier.routes').then(
            (m) => m.dossierRoutes,
          ),
      },
      {
        path: 'about',
        loadChildren: () =>
          import('./features/about/about.routes').then((m) => m.aboutRoutes),
      },
      { path: 'not-found', loadComponent: notFound },
      { path: '**', loadComponent: notFound },
    ],
  },
  { path: '**', loadComponent: notFound },
];
