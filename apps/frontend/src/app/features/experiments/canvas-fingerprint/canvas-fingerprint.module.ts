import { TechniqueModule } from '../experiment.model';
import { CanvasFingerprintReadout } from './canvas-fingerprint-readout/canvas-fingerprint-readout';
import { forgetCanvasFingerprint } from './canvas-fingerprint.cleanup';
import { collectCanvasFingerprint } from './canvas-fingerprint.collector';

export const CANVAS_FINGERPRINT_MODULE: TechniqueModule = {
  collect: collectCanvasFingerprint,
  readout: CanvasFingerprintReadout,
  cleanup: forgetCanvasFingerprint,
};
