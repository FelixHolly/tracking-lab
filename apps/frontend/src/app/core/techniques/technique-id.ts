export const TECHNIQUE_IDS = [
  'request-data',
  'first-party-storage',
  'tracking-pixel',
  'third-party-cookie',
  'link-decoration',
  'etag',
  'cookie-respawning',
  'canvas-fingerprint',
] as const;

export type TechniqueId = (typeof TECHNIQUE_IDS)[number];

export function isTechniqueId(value: string): value is TechniqueId {
  return (TECHNIQUE_IDS as readonly string[]).includes(value);
}

export const ACT_IDS = ['every-site', 'who-else', 'not-enough'] as const;

export type ActId = (typeof ACT_IDS)[number];

export const OUTCOME_KINDS = [
  'exposed',
  'protected',
  'inconclusive',
  'failed',
] as const;

export type OutcomeKind = (typeof OUTCOME_KINDS)[number];
