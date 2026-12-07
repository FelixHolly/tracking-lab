import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleService } from '../../../core/i18n/locale.service';
import { ResolvedExperiment } from '../experiment.resolver';
import { ExperimentRunner } from '../experiment-runner/experiment-runner';

@Component({
  selector: 'app-home-page',
  imports: [ExperimentRunner, RouterLink],
  templateUrl: './home-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  readonly experiment = input.required<ResolvedExperiment>();

  private readonly localeService = inject(LocaleService);

  protected readonly text = this.localeService.text;
  protected readonly labLink = computed(() => [
    '/',
    this.localeService.locale(),
    'lab',
  ]);
}
