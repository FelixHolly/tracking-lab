import { UiText } from '../../core/i18n/ui-text.model';
import { ExperimentContent, ExperimentDefinition } from './experiment.model';

export function disclosureLines(
  definition: ExperimentDefinition,
  content: ExperimentContent,
  text: UiText,
): readonly string[] {
  const { storesOnServer, leavesLabDomain } = definition.disclosure;
  return [
    ...content.disclosure,
    ...(storesOnServer ? [text.serverKeeps] : []),
    ...(leavesLabDomain ? [] : [text.staysOnSite]),
  ];
}
