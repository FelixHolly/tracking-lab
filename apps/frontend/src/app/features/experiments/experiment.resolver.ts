import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { routeLocale } from '../../core/i18n/route-locale';
import { isTechniqueId } from '../../core/techniques/technique-id';
import { findExperiment } from './experiment-registry';
import { ExperimentContent, RegistryEntry } from './experiment.model';

export interface ResolvedExperiment {
  entry: RegistryEntry;
  content: ExperimentContent;
}

export const experimentResolver: ResolveFn<ResolvedExperiment> = async (
  route,
) => {
  const router = inject(Router);
  const locale = routeLocale(route);
  const id = route.paramMap.get('technique') ?? '';
  const entry = isTechniqueId(id) ? findExperiment(id) : undefined;
  if (!entry) {
    return new RedirectCommand(router.parseUrl(`/${locale}/not-found`), {
      skipLocationChange: true,
    });
  }
  return { entry, content: await entry.content[locale]() };
};
