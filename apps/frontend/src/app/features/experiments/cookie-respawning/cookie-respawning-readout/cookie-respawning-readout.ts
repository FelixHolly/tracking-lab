import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { fill } from '../../../../core/i18n/ui-text.model';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { CookieRespawningReadout as Readout } from '../cookie-respawning.collector';

@Component({
  selector: 'app-cookie-respawning-readout',
  templateUrl: './cookie-respawning-readout.html',
  styleUrl: './cookie-respawning-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CookieRespawningReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  protected readonly labels = computed(() => this.content().labels ?? {});

  private readonly text = computed(() => {
    const readout = this.result().readout;
    const labels = this.labels();
    const text = this.content().outcomes[this.result().outcome.reason];
    const values = {
      places: 1 + (readout?.copies.length ?? 0),
      store: readout?.restoredFrom ? (labels[readout.restoredFrom] ?? '') : '',
    };
    return {
      headline: fill(text?.headline ?? '', values),
      explanation: fill(text?.explanation ?? '', values),
    };
  });
  protected readonly headline = computed(() => this.text().headline);
  protected readonly explanation = computed(() => this.text().explanation);

  protected readonly jar = computed(() =>
    (this.result().readout?.jar ?? []).map(({ moment, cookie }) => ({
      moment: this.labels()[moment],
      cookie,
    })),
  );

  protected readonly copies = computed(() => {
    const readout = this.result().readout;
    if (!readout) {
      return null;
    }
    const labels = this.labels();
    return readout.copies.length > 0
      ? readout.copies.map((store) => labels[`${store}Name`]).join(', ')
      : labels['noCopies'];
  });
}
