import {
  OUTCOME_KINDS,
  OutcomeKind,
  TechniqueId,
  isTechniqueId,
} from '../techniques/technique-id';

export const FACT_CATEGORIES = [
  'location',
  'device',
  'identifier',
  'journey',
  'defence',
] as const;

export type FactCategory = (typeof FACT_CATEGORIES)[number];

export const FACT_KEYS = [
  'ip-address',
  'ip-location',
  'network',
  'browser',
  'system',
  'languages',
  'came-from',
  'cache-identifier',
  'cache-not-reused',
  'cookie-identifier',
  'storage-identifier',
  'storage-refused',
  'seen-by-tracker',
  'tracker-cookie-kept',
  'tracker-cookie-refused',
  'pixel-blocked',
  'followed-by-cookie',
  'third-party-cookie-kept-apart',
  'third-party-cookie-refused',
  'tracker-not-loaded',
  'followed-by-link',
  'known-parameter-removed',
  'link-identifiers-removed',
  'respawned-identifier',
  'all-copies-removed',
  'copies-refused',
  'canvas-picture',
  'canvas-noise',
  'canvas-read-blocked',
] as const;

export type FactKey = (typeof FACT_KEYS)[number];

export interface DossierFact {
  category: FactCategory;
  key: FactKey;
  value: string;
}

export type TechniqueState = Readonly<Record<string, string>>;

/** Runs of trips that left this tab and have not come back yet, by technique. */
export type HeldRuns = Partial<Record<TechniqueId, TechniqueState>>;

export interface DossierEntry {
  techniqueId: TechniqueId;
  step: number;
  ranAt: string;
  outcome: OutcomeKind;
  facts: readonly DossierFact[];
  state: TechniqueState;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isOneOf = <T extends string>(
  options: readonly T[],
  value: unknown,
): value is T =>
  typeof value === 'string' && (options as readonly string[]).includes(value);

const isFact = (value: unknown): value is DossierFact =>
  isObject(value) &&
  isOneOf(FACT_CATEGORIES, value['category']) &&
  isOneOf(FACT_KEYS, value['key']) &&
  typeof value['value'] === 'string';

const isState = (value: unknown): value is Record<string, string> =>
  isObject(value) &&
  Object.values(value).every((item) => typeof item === 'string');

const isEntry = (value: unknown): value is DossierEntry =>
  isObject(value) &&
  typeof value['techniqueId'] === 'string' &&
  isTechniqueId(value['techniqueId']) &&
  typeof value['step'] === 'number' &&
  typeof value['ranAt'] === 'string' &&
  !Number.isNaN(Date.parse(value['ranAt'])) &&
  isOneOf(OUTCOME_KINDS, value['outcome']) &&
  Array.isArray(value['facts']) &&
  value['facts'].every(isFact) &&
  isState(value['state']);

export function parseDossier(raw: string | null): DossierEntry[] {
  if (raw === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function parseHeldRuns(raw: string | null): HeldRuns {
  if (raw === null) {
    return {};
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isObject(parsed)) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([id, state]) => isTechniqueId(id) && isState(state),
      ),
    );
  } catch {
    return {};
  }
}
