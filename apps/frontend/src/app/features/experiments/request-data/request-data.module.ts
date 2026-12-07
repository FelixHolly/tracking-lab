import { TechniqueModule } from '../experiment.model';
import { RequestDataReadout } from './request-data-readout/request-data-readout';
import { forgetRequestData } from './request-data.cleanup';
import { collectRequestData } from './request-data.collector';

export const REQUEST_DATA_MODULE: TechniqueModule = {
  collect: collectRequestData,
  readout: RequestDataReadout,
  cleanup: forgetRequestData,
};
