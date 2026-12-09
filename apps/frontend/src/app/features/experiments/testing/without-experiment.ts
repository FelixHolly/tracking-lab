import { TechniqueId } from '../../../core/techniques/technique-id';
import { EXPERIMENTS } from '../experiment-registry';

/** Runs a check as if a step were not built yet. The catalogue is meant to grow one step at a time. */
export async function withoutExperiment(
  id: TechniqueId,
  check: () => Promise<void>,
): Promise<void> {
  const entry = EXPERIMENTS[id];
  delete EXPERIMENTS[id];
  try {
    await check();
  } finally {
    if (entry) {
      EXPERIMENTS[id] = entry;
    }
  }
}
