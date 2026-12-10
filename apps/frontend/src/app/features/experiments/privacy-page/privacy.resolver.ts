import { ResolveFn } from '@angular/router';
import { Locale } from '../../../core/i18n/locale';
import { routeLocale } from '../../../core/i18n/route-locale';
import { UI_TEXT } from '../../../core/i18n/ui-text';
import { fill } from '../../../core/i18n/ui-text.model';
import { TechniqueId } from '../../../core/techniques/technique-id';
import { disclosureLines } from '../disclosure-lines';
import { findExperiment } from '../experiment-registry';
import { LAB_PATH } from '../lab-path';
import { PrivacyContent } from './privacy.content';

export interface DisclosedExperiment {
  id: TechniqueId;
  title: string;
  lines: readonly string[];
  further: readonly { button: string; disclosure: string }[];
}

export interface PrivacyPageData {
  content: PrivacyContent;
  experiments: readonly DisclosedExperiment[];
}

const CONTENT: Readonly<Record<Locale, () => Promise<PrivacyContent>>> = {
  en: () => import('./privacy.content.en').then((m) => m.PRIVACY_CONTENT_EN),
  de: () => import('./privacy.content.de').then((m) => m.PRIVACY_CONTENT_DE),
};

export const privacyResolver: ResolveFn<PrivacyPageData> = async (route) => {
  const locale = routeLocale(route);
  const text = UI_TEXT[locale];
  const content = await CONTENT[locale]();
  const steps = LAB_PATH.flatMap((act) => act.steps);
  const experiments = await Promise.all(
    steps.map(async (id): Promise<DisclosedExperiment | null> => {
      const entry = findExperiment(id);
      if (!entry) {
        return null;
      }
      const experiment = await entry.content[locale]();
      return {
        id,
        title: text.technique[id],
        lines: disclosureLines(entry.definition, experiment, text),
        further: Object.values(experiment.actions ?? {}).map((action) => ({
          button: fill(content.experiments.furtherButton, {
            label: action.label,
          }),
          disclosure: action.disclosure,
        })),
      };
    }),
  );
  return {
    content,
    experiments: experiments.filter((experiment) => experiment !== null),
  };
};
