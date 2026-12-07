import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { FactKey } from '../../../../core/dossier/dossier.model';
import { FORMAT_LOCALE } from '../../../../core/i18n/locale';
import { LocaleService } from '../../../../core/i18n/locale.service';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { RequestDataReadout as RequestDataReadoutData } from '../request-data.collector';

@Component({
  selector: 'app-request-data-readout',
  templateUrl: './request-data-readout.html',
  styleUrl: './request-data-readout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestDataReadout {
  readonly result = input.required<ExperimentResult<RequestDataReadoutData>>();
  readonly content = input.required<ExperimentContent>();

  private readonly localeService = inject(LocaleService);

  protected readonly text = computed(
    () => this.content().outcomes[this.result().outcome.reason],
  );
  protected readonly labels = computed(() => this.content().labels ?? {});
  protected readonly readout = computed(() => this.result().readout);

  protected readonly rows = computed(() => {
    const readout = this.readout();
    if (!readout) {
      return [];
    }
    const candidates: readonly (readonly [
      FactKey,
      string | null | undefined,
    ])[] = [
      ['ip-address', readout.ipAddress],
      ['ip-location', this.place(readout)],
      ['network', readout.network],
      ['browser', readout.browser],
      ['system', readout.system],
      ['languages', readout.languages.join(', ')],
      ['came-from', readout.cameFrom],
    ];
    const names = this.localeService.text().facts;
    return candidates.flatMap(([key, value]) =>
      value ? [{ key, label: names[key], value }] : [],
    );
  });

  protected readonly usesLocationData = computed(() => {
    const readout = this.readout();
    return Boolean(readout?.city || readout?.countryCode || readout?.network);
  });

  private place(readout: RequestDataReadoutData): string {
    const country = readout.countryCode
      ? new Intl.DisplayNames([FORMAT_LOCALE[this.localeService.locale()]], {
          type: 'region',
        }).of(readout.countryCode)
      : undefined;
    return [readout.city, country].filter((part) => part).join(', ');
  }
}
