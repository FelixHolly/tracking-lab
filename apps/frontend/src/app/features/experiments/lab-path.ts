import { ActId, TechniqueId } from '../../core/techniques/technique-id';

export interface LabAct {
  id: ActId;
  steps: readonly TechniqueId[];
}

export const LAB_PATH: readonly LabAct[] = [
  { id: 'every-site', steps: ['request-data', 'first-party-storage'] },
  {
    id: 'who-else',
    steps: ['tracking-pixel', 'third-party-cookie', 'link-decoration'],
  },
  {
    id: 'not-enough',
    steps: ['etag', 'cookie-respawning', 'canvas-fingerprint'],
  },
];

const ORDER: readonly TechniqueId[] = LAB_PATH.flatMap((act) => act.steps);

export function stepOf(id: TechniqueId): number {
  return ORDER.indexOf(id) + 1;
}

export function isLastStep(id: TechniqueId): boolean {
  return stepOf(id) === ORDER.length;
}

export function actOf(id: TechniqueId): ActId {
  const act = LAB_PATH.find((candidate) => candidate.steps.includes(id));
  if (!act) {
    throw new Error(`${id} is not on the lab path`);
  }
  return act.id;
}

export function nextAvailable(
  id: TechniqueId,
  exists: (candidate: TechniqueId) => boolean,
): TechniqueId | undefined {
  return ORDER.slice(stepOf(id)).find(exists);
}
