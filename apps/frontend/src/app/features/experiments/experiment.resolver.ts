import { inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RedirectCommand,
  ResolveFn,
  Router,
} from '@angular/router';
import { routeLocale } from '../../core/i18n/route-locale';
import { TechniqueId, isTechniqueId } from '../../core/techniques/technique-id';
import { findExperiment } from './experiment-registry';
import {
  ExperimentContent,
  RegistryEntry,
  ShownCode,
} from './experiment.model';

export interface ResolvedExperiment {
  entry: RegistryEntry;
  content: ExperimentContent;
  code: readonly ShownCode[];
}

function resolverFor(
  techniqueOf: (route: ActivatedRouteSnapshot) => string,
): ResolveFn<ResolvedExperiment> {
  return async (route) => {
    const router = inject(Router);
    const locale = routeLocale(route);
    const id = techniqueOf(route);
    const entry = isTechniqueId(id) ? findExperiment(id) : undefined;
    if (!entry) {
      return new RedirectCommand(router.parseUrl(`/${locale}/not-found`), {
        skipLocationChange: true,
      });
    }
    const [content, code] = await Promise.all([
      entry.content[locale](),
      entry.shownCode(),
    ]);
    return { entry, content, code };
  };
}

export const experimentResolver = resolverFor(
  (route) => route.paramMap.get('technique') ?? '',
);

const FIRST_EXPERIMENT: TechniqueId = 'request-data';

export const firstExperimentResolver = resolverFor(() => FIRST_EXPERIMENT);
