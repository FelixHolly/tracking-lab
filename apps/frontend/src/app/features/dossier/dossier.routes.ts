import { Route } from '@angular/router';
import { pageTitle } from '../../core/i18n/route-locale';

export const dossierRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./dossier-page/dossier-page').then((m) => m.DossierPage),
    title: pageTitle((text) => text.dossier.title),
  },
];
