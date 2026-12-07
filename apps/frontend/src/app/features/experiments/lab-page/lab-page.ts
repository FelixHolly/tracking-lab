import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { LocaleService } from '../../../core/i18n/locale.service';
import { findExperiment } from '../experiment-registry';
import { LAB_PATH, stepOf } from '../lab-path';

@Component({
  selector: 'app-lab-page',
  imports: [RouterLink],
  templateUrl: './lab-page.html',
  styleUrl: './lab-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabPage {
  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);

  protected readonly text = this.localeService.text;

  protected readonly acts = computed(() =>
    LAB_PATH.map((act) => ({
      id: act.id,
      title: this.text().act[act.id],
      start: stepOf(act.steps[0]),
      steps: act.steps.map((id) => {
        const outcome = this.dossier.entryFor(id)?.outcome;
        return {
          id,
          title: this.text().technique[id],
          link: findExperiment(id)
            ? ['/', this.localeService.locale(), 'lab', id]
            : null,
          outcome: outcome ? this.text().outcome[outcome] : null,
        };
      }),
    })),
  );
}
