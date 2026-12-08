import { TechniqueModule } from '../experiment.model';
import { runCleanup } from '../run-cleanup';
import { LinkDecorationReadout } from './link-decoration-readout/link-decoration-readout';
import { collectLinkDecoration } from './link-decoration.collector';

export const LINK_DECORATION_MODULE: TechniqueModule = {
  collect: collectLinkDecoration,
  readout: LinkDecorationReadout,
  cleanup: runCleanup('/api/experiments/link-decoration/runs'),
};
