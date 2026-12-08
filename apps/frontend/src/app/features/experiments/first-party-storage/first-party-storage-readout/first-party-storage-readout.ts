import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { fill } from '../../../../core/i18n/ui-text.model';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { FirstPartyStorageReadout as Readout } from '../first-party-storage.collector';

const ATTRIBUTES = ['maxAge', 'path', 'secure', 'httpOnly', 'sameSite'];

@Component({
  selector: 'app-first-party-storage-readout',
  templateUrl: './first-party-storage-readout.html',
  styleUrl: './first-party-storage-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FirstPartyStorageReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  private readonly facts = inject(LocaleService).text;

  private readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});

  protected readonly headline = computed(() => {
    const readout = this.result().readout;
    return fill(this.text()?.headline ?? '', {
      visits: readout?.cookieId
        ? readout.visits
        : (readout?.storageVisits ?? 0),
    });
  });
  protected readonly explanation = computed(
    () => this.text()?.explanation ?? '',
  );

  protected readonly rows = computed(() => {
    const readout = this.result().readout;
    if (!readout) {
      return [];
    }
    const names = this.facts().facts;
    const labels = this.labels();
    return [
      ...(readout.cookieId
        ? [
            { label: names['cookie-identifier'], value: readout.cookieId },
            { label: labels['serverVisits'], value: String(readout.visits) },
          ]
        : []),
      ...(readout.storageId
        ? [
            { label: names['storage-identifier'], value: readout.storageId },
            {
              label: labels['storageVisits'],
              value: String(readout.storageVisits),
            },
          ]
        : []),
    ];
  });

  protected readonly cookieLine = computed(() => {
    const readout = this.result().readout;
    return readout?.cookieId ? readout.setCookie : null;
  });

  protected readonly attributes = computed(() =>
    ATTRIBUTES.map((attribute) => this.labels()[attribute]),
  );
}
