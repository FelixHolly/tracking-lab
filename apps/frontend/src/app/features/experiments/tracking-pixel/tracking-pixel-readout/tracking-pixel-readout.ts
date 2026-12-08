import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { FORMAT_LOCALE } from '../../../../core/i18n/locale';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { TrackingPixelReadout as Readout } from '../tracking-pixel.collector';

@Component({
  selector: 'app-tracking-pixel-readout',
  templateUrl: './tracking-pixel-readout.html',
  styleUrl: './tracking-pixel-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TrackingPixelReadout {
  readonly result = input.required<ExperimentResult<Readout>>();
  readonly content = input.required<ExperimentContent>();

  private readonly locale = inject(LocaleService).locale;

  protected readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});

  protected readonly note = computed(() => {
    const readout = this.result().readout;
    if (!readout || readout.requests === 0) {
      return null;
    }
    const labels = this.labels();
    const yesNo = (value: boolean) => labels[value ? 'yes' : 'no'];
    return {
      site: labels[`site-${readout.seenOn}`] ?? readout.seenOn,
      seenAt: readout.firstSeenAt,
      time: readout.firstSeenAt
        ? new Intl.DateTimeFormat(FORMAT_LOCALE[this.locale()], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }).format(new Date(readout.firstSeenAt))
        : '',
      rows: [
        { label: labels['requests'], value: String(readout.requests) },
        { label: labels['sameAddress'], value: yesNo(readout.sameAddress) },
        { label: labels['sameBrowser'], value: yesNo(readout.sameBrowser) },
        {
          label: labels['cookieReturned'],
          value: yesNo(readout.cookieReturned),
        },
      ],
    };
  });
}
