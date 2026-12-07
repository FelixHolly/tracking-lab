import { Route } from '@angular/router';
import { pageTitle } from '../../core/i18n/route-locale';
import { isTechniqueId } from '../../core/techniques/technique-id';
import {
  experimentResolver,
  firstExperimentResolver,
} from './experiment.resolver';

export const experimentsRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () =>
      import('./home-page/home-page').then((m) => m.HomePage),
    resolve: { experiment: firstExperimentResolver },
    title: pageTitle(() => undefined),
  },
  {
    path: 'lab',
    loadComponent: () => import('./lab-page/lab-page').then((m) => m.LabPage),
    title: pageTitle((text) => text.lab.title),
  },
  {
    path: 'lab/:technique',
    loadComponent: () =>
      import('./experiment-page/experiment-page').then((m) => m.ExperimentPage),
    resolve: { experiment: experimentResolver },
    title: pageTitle((text, route) => {
      const id = route.paramMap.get('technique') ?? '';
      return isTechniqueId(id) ? text.technique[id] : undefined;
    }),
  },
];
