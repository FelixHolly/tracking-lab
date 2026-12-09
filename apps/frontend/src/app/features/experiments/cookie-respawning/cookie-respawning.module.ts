import { TechniqueModule } from '../experiment.model';
import { CookieRespawningReadout } from './cookie-respawning-readout/cookie-respawning-readout';
import { forgetCookieRespawning } from './cookie-respawning.cleanup';
import { collectCookieRespawning } from './cookie-respawning.collector';

export const COOKIE_RESPAWNING_MODULE: TechniqueModule = {
  collect: collectCookieRespawning,
  readout: CookieRespawningReadout,
  cleanup: forgetCookieRespawning,
};
