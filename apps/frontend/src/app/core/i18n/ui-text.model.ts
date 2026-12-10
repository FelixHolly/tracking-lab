import { FactKey } from '../dossier/dossier.model';
import { ActId, OutcomeKind, TechniqueId } from '../techniques/technique-id';
import { Locale } from './locale';

export interface UiText {
  skipToContent: string;
  languageSwitch: string;
  languageNames: Record<Locale, string>;
  dossierLink: string;
  run: string;
  checkAgain: string;
  disclosureHeading: string;
  staysOnSite: string;
  serverKeeps: string;
  needsJavaScript: string;
  failed: string;
  outcome: Record<OutcomeKind, string>;
  howItWorks: string;
  whoUsesIt: string;
  protection: string;
  codeBrowser: string;
  codeServer: string;
  codeTracker: string;
  stepOf: string;
  inPreparation: string;
  next: string;
  toDossier: string;
  sourcePublished: string;
  sourceRead: string;
  verified: {
    caption: string;
    browser: string;
    version: string;
    result: string;
    checkedOn: string;
  };
  act: Record<ActId, string>;
  technique: Record<TechniqueId, string>;
  notFound: { title: string; home: string };
  home: { headline: string; lead: string; run: string; toLab: string };
  lab: { title: string; lead: string };
  dossier: {
    title: string;
    subtitle: string;
    empty: string;
    tab: string;
    fromStep: string;
    location: string;
    device: string;
    identifier: string;
    journey: string;
    defence: string;
    note: string;
  };
  facts: Record<FactKey, string>;
  forget: { button: string; done: string; partial: string };
  pages: { navigation: string; about: string; privacy: string; source: string };
}

export function fill(
  template: string,
  values: Readonly<Record<string, string | number>>,
): string {
  return template.replace(/\{(\w+)\}/g, (placeholder, key: string) =>
    key in values ? String(values[key]) : placeholder,
  );
}
