import { Type } from '@angular/core';
import { DossierFact } from '../../core/dossier/dossier.model';
import { Locale } from '../../core/i18n/locale';
import { OutcomeKind, TechniqueId } from '../../core/techniques/technique-id';

export type TechniqueGroup =
  | 'stored-identifiers'
  | 'fingerprinting'
  | 'network'
  | 'cross-site'
  | 'behaviour';

export type TechniqueStatus = 'in-use' | 'mitigated' | 'historical';

export type SiteRole = 'lab' | 'news' | 'shop' | 'tracker';

export type IsoDate = `${number}-${number}-${number}`;

export interface Source {
  id: string;
  title: string;
  publisher: string;
  url: string;
  publishedOn?: IsoDate;
  accessedOn: IsoDate;
}

export interface BrowserResult {
  browser: 'chrome' | 'firefox' | 'safari';
  version: string;
  outcome: OutcomeKind;
  verifiedOn: IsoDate;
}

export interface Disclosure {
  storesInBrowser: boolean;
  storesOnServer: boolean;
  leavesLabDomain: boolean;
}

export interface ExperimentDefinition {
  id: TechniqueId;
  group: TechniqueGroup;
  status: TechniqueStatus;
  lastVerified: IsoDate;
  runsOn: readonly SiteRole[];
  disclosure: Disclosure;
  sources: readonly Source[];
  verifiedBrowsers: readonly BrowserResult[];
}

export interface Outcome {
  kind: OutcomeKind;
  reason: string;
}

export type TechniqueState = Readonly<Record<string, string>>;

export interface ExperimentResult<TReadout> {
  outcome: Outcome;
  readout: TReadout | null;
  facts: readonly DossierFact[];
  state: TechniqueState;
  /** Set when the experiment goes on at another site: the address to open next. */
  continueAt?: string;
  /** Set when the visitor may take one more step now: its name. The page shows a second button for it. */
  offers?: string;
  /** Set by a failed run that may still have changed something: the state to keep for the next run. */
  remember?: TechniqueState;
}

export interface CollectorContext {
  fetch: typeof fetch;
  state: TechniqueState;
  signal: AbortSignal;
  locale: Locale;
  /** The run named in the address, when the visitor returns from a trip this tab started. */
  returnedRun: string | null;
  /** The further step the visitor pressed, or null for the run button. */
  action: string | null;
}

export type Collector<TReadout> = (
  context: CollectorContext,
) => Promise<ExperimentResult<TReadout>>;

export type TechniqueCleanup = (
  state: TechniqueState,
  fetcher: typeof fetch,
) => Promise<void>;

export interface PrevalenceClaim {
  statement: string;
  sourceIds: readonly [string, ...string[]];
}

export interface OutcomeText {
  headline: string;
  explanation: string;
}

export interface ActionText {
  label: string;
  disclosure: string;
}

export interface ExperimentContent {
  technicalName: string;
  intro: readonly [string] | readonly [string, string];
  disclosure: readonly [string, ...string[]];
  outcomes: Readonly<Record<string, OutcomeText>>;
  followUp: string;
  howItWorks: readonly [string, ...string[]];
  whoUsesIt: readonly PrevalenceClaim[];
  protection: readonly [string, ...string[]];
  labels?: Readonly<Record<string, string>>;
  /** The run button's label after a run, where "Check again" does not fit. */
  again?: string;
  actions?: Readonly<Record<string, ActionText>>;
}

export interface ShownCode {
  label: 'browser' | 'server' | 'tracker';
  language: 'typescript' | 'java' | 'javascript';
  path: string;
  code: string;
}

export interface TechniqueModule {
  collect: Collector<unknown>;
  readout: Type<unknown>;
  cleanup: TechniqueCleanup;
}

export interface RegistryEntry {
  definition: ExperimentDefinition;
  content: Readonly<Record<Locale, () => Promise<ExperimentContent>>>;
  load: () => Promise<TechniqueModule>;
  shownCode: () => Promise<readonly ShownCode[]>;
}
