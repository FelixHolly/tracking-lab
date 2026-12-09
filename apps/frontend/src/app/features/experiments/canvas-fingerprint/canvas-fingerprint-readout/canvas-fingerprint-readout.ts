import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { CanvasFingerprintReadout as Readout } from '../canvas-fingerprint.collector';

const SHORT = 8;

@Component({
  selector: 'app-canvas-fingerprint-readout',
  templateUrl: './canvas-fingerprint-readout.html',
  styleUrl: './canvas-fingerprint-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CanvasFingerprintReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  private readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});
  protected readonly headline = computed(() => this.text()?.headline ?? '');
  protected readonly explanation = computed(
    () => this.text()?.explanation ?? '',
  );
  protected readonly image = computed(() => this.result().readout?.image);

  protected readonly rows = computed(() => {
    const readout = this.result().readout;
    if (!readout?.fingerprint) {
      return [];
    }
    const labels = this.labels();
    return [
      { label: labels['code'], value: short(readout.fingerprint) },
      ...(readout.secondFingerprint
        ? [
            {
              label: labels['secondRead'],
              value: short(readout.secondFingerprint),
            },
          ]
        : []),
      ...(readout.seenElsewhere !== null
        ? [
            {
              label: labels['seenElsewhere'],
              value: String(readout.seenElsewhere),
            },
            {
              label: labels['seenFromThisTab'],
              value: String(readout.seenFromThisTab),
            },
          ]
        : []),
    ];
  });
}

function short(fingerprint: string): string {
  return `${fingerprint.slice(0, SHORT)}...`;
}
