import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { routeLocale } from '../../core/i18n/route-locale';
import { isTechniqueId } from '../../core/techniques/technique-id';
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
  const [content, code] = await Promise.all([
    entry.content[locale](),
    entry.shownCode(),
  ]);
  return { entry, content, code };
};
