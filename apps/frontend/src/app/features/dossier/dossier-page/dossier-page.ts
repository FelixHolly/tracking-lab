import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { FACT_CATEGORIES } from '../../../core/dossier/dossier.model';
import { LocaleService } from '../../../core/i18n/locale.service';
import { fill } from '../../../core/i18n/ui-text.model';

@Component({
  selector: 'app-dossier-page',
  imports: [RouterLink],
  templateUrl: './dossier-page.html',
  styleUrl: './dossier-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DossierPage {
  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);

  protected readonly locale = this.localeService.locale;
  protected readonly text = this.localeService.text;

  protected readonly subtitle = computed(() =>
    fill(this.text().dossier.subtitle, {
      done: this.dossier.entries().length,
    }),
  );

  protected readonly groups = computed(() => {
    const facts = this.dossier.entries().flatMap((entry) =>
      entry.facts.map((fact) => ({
        category: fact.category,
        id: `${entry.techniqueId}:${fact.key}`,
        label: this.text().facts[fact.key],
        value: fact.value,
        step: entry.step,
        link: ['/', this.locale(), 'lab', entry.techniqueId],
        linkLabel: fill(this.text().dossier.fromStep, { n: entry.step }),
      })),
    );
    return FACT_CATEGORIES.map((category) => ({
      category,
      heading: this.text().dossier[category],
      facts: facts.filter((fact) => fact.category === category),
    })).filter((group) => group.facts.length > 0);
  });
}
