import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { ThirdPartyCookieReadout as Readout } from '../third-party-cookie.collector';

@Component({
  selector: 'app-third-party-cookie-readout',
  templateUrl: './third-party-cookie-readout.html',
  styleUrl: './third-party-cookie-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThirdPartyCookieReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  protected readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});

  protected readonly rows = computed(() => {
    const readout = this.result().readout;
    if (!readout || readout.verdict === 'unclear') {
      return [];
    }
    const labels = this.labels();
    return [
      { label: labels['newsRequests'], value: String(readout.newsRequests) },
      { label: labels['shopRequests'], value: String(readout.shopRequests) },
    ];
  });
}
