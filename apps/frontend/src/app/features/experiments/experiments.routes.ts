import { Route } from '@angular/router';
import { pageTitle } from '../../core/i18n/route-locale';
import { isTechniqueId } from '../../core/techniques/technique-id';
import { experimentResolver } from './experiment.resolver';

export const experimentsRoutes: Route[] = [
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
