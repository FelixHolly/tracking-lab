import { TechniqueModule } from '../experiment.model';
import { FirstPartyStorageReadout } from './first-party-storage-readout/first-party-storage-readout';
import { forgetFirstPartyStorage } from './first-party-storage.cleanup';
import { collectFirstPartyStorage } from './first-party-storage.collector';

export const FIRST_PARTY_STORAGE_MODULE: TechniqueModule = {
  collect: collectFirstPartyStorage,
  readout: FirstPartyStorageReadout,
  cleanup: forgetFirstPartyStorage,
};
