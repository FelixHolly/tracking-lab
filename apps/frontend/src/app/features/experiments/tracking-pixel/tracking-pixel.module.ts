import { TechniqueModule } from '../experiment.model';
import { runCleanup } from '../run-cleanup';
import { TrackingPixelReadout } from './tracking-pixel-readout/tracking-pixel-readout';
import { collectTrackingPixel } from './tracking-pixel.collector';

export const TRACKING_PIXEL_MODULE: TechniqueModule = {
  collect: collectTrackingPixel,
  readout: TrackingPixelReadout,
  cleanup: runCleanup('/api/experiments/tracking-pixel/runs'),
};
