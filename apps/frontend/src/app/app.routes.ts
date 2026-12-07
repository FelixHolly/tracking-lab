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
      { path: 'not-found', loadComponent: notFound },
      { path: '**', loadComponent: notFound },
    ],
  },
  { path: '**', loadComponent: notFound },
];
