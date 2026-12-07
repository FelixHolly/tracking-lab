import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { fill } from '../../../../core/i18n/ui-text.model';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { EtagReadout as EtagReadoutData } from '../etag.collector';

@Component({
  selector: 'app-etag-readout',
  templateUrl: './etag-readout.html',
  styleUrl: './etag-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EtagReadout {
  readonly result = input.required<ExperimentResult<EtagReadoutData>>();
  readonly content = input.required<ExperimentContent>();

  private readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );

  protected readonly headline = computed(() =>
    fill(this.text()?.headline ?? '', {
      visits: this.result().readout?.visits ?? 0,
    }),
  );
  protected readonly explanation = computed(
    () => this.text()?.explanation ?? '',
  );
  protected readonly sentHeader = computed(() => {
    const readout = this.result().readout;
    return readout?.revalidated ? `If-None-Match: "${readout.token}"` : null;
  });
}
