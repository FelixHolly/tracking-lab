import { TechniqueModule } from '../experiment.model';
import { EtagReadout } from './etag-readout/etag-readout';
import { forgetEtag } from './etag.cleanup';
import { collectEtag } from './etag.collector';

export const ETAG_MODULE: TechniqueModule = {
  collect: collectEtag,
  readout: EtagReadout,
  cleanup: forgetEtag,
};
