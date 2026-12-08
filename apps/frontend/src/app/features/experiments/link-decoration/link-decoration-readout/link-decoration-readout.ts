import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import {
  DecorationVerdict,
  LinkDecorationReadout as Readout,
} from '../link-decoration.collector';

const ARRIVED: Partial<
  Record<DecorationVerdict, { known: boolean; unknown: boolean }>
> = {
  'both-arrived': { known: true, unknown: true },
  'only-unknown-arrived': { known: false, unknown: true },
  'only-known-arrived': { known: true, unknown: false },
  stripped: { known: false, unknown: false },
};

@Component({
  selector: 'app-link-decoration-readout',
  templateUrl: './link-decoration-readout.html',
  styleUrl: './link-decoration-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LinkDecorationReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  protected readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});

  protected readonly rows = computed(() => {
    const arrived = ARRIVED[this.result().readout?.verdict ?? 'unclear'];
    if (!arrived) {
      return [];
    }
    const labels = this.labels();
    const yesNo = (value: boolean) => labels[value ? 'arrived' : 'removed'];
    return [
      { label: 'fbclid', value: yesNo(arrived.known) },
      { label: 'visit_ref', value: yesNo(arrived.unknown) },
    ];
  });
}
