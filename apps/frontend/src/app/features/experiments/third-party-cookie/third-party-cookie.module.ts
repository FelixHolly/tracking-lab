import { TechniqueModule } from '../experiment.model';
import { runCleanup } from '../run-cleanup';
import { ThirdPartyCookieReadout } from './third-party-cookie-readout/third-party-cookie-readout';
import { collectThirdPartyCookie } from './third-party-cookie.collector';

export const THIRD_PARTY_COOKIE_MODULE: TechniqueModule = {
  collect: collectThirdPartyCookie,
  readout: ThirdPartyCookieReadout,
  cleanup: runCleanup('/api/experiments/third-party-cookie/runs'),
};
