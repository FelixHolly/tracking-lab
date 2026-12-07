import { TechniqueId } from '../../core/techniques/technique-id';
import { RegistryEntry } from './experiment.model';

export const EXPERIMENTS: Partial<Record<TechniqueId, RegistryEntry>> = {};

export function findExperiment(id: TechniqueId): RegistryEntry | undefined {
  return EXPERIMENTS[id];
}
