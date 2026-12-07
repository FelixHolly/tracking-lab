import { TechniqueCleanup } from '../experiment.model';

// The server keeps nothing for this experiment, so there is nothing to ask it to forget.
export const forgetRequestData: TechniqueCleanup = async () => undefined;
