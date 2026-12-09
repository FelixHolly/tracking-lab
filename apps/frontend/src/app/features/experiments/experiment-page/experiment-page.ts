import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { FORMAT_LOCALE } from '../../../core/i18n/locale';
import { LocaleService } from '../../../core/i18n/locale.service';
import { fill } from '../../../core/i18n/ui-text.model';
import { CodeBlock } from '../../../shared/code-block/code-block';
import { findExperiment } from '../experiment-registry';
import { IsoDate, ShownCode } from '../experiment.model';
import { ResolvedExperiment } from '../experiment.resolver';
import { ExperimentRunner } from '../experiment-runner/experiment-runner';
import {
  LAB_PATH,
  actOf,
  isLastStep,
  nextAvailable,
  stepOf,
} from '../lab-path';

@Component({
  selector: 'app-experiment-page',
  imports: [CodeBlock, ExperimentRunner, RouterLink],
  templateUrl: './experiment-page.html',
  styleUrl: './experiment-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperimentPage {
  readonly experiment = input.required<ResolvedExperiment>();
  /** The address parameter `run`, present when the visitor returns from a trip. */
  readonly run = input<string>();

  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);

  protected readonly locale = this.localeService.locale;
  protected readonly text = this.localeService.text;
  protected readonly entry = computed(() => this.experiment().entry);
  protected readonly content = computed(() => this.experiment().content);

  private readonly id = computed(() => this.entry().definition.id);

  protected readonly title = computed(() => this.text().technique[this.id()]);

  protected readonly position = computed(() => {
    const step = fill(this.text().stepOf, { n: stepOf(this.id()) });
    return `${step}. ${this.text().act[actOf(this.id())]}`;
  });

  protected readonly path = computed(() =>
    LAB_PATH.flatMap((act, index) => [
      ...(index > 0 ? [{ gap: true, here: false, done: false }] : []),
      ...act.steps.map((step) => ({
        gap: false,
        here: step === this.id(),
        done: this.dossier.entryFor(step) !== undefined,
      })),
    ]),
  );

  protected readonly claims = computed(() => {
    const sources = this.entry().definition.sources;
    return this.content().whoUsesIt.map((claim) => ({
      statement: claim.statement,
      sources: sources
        .filter((source) => claim.sourceIds.includes(source.id))
        .map((source) => ({
          ...source,
          details: [
            source.publisher,
            source.publishedOn
              ? fill(this.text().sourcePublished, {
                  date: this.date(source.publishedOn),
                })
              : null,
            fill(this.text().sourceRead, {
              date: this.date(source.accessedOn),
            }),
          ]
            .filter((part) => part !== null)
            .join(', '),
        })),
    }));
  });

  protected readonly code = computed(() =>
    this.experiment().code.map((file) => ({
      ...file,
      caption: `${this.codeLabel(file.label)}: ${file.path.slice(file.path.lastIndexOf('/') + 1)}`,
    })),
  );

  protected readonly verified = computed(() =>
    this.entry().definition.verifiedBrowsers.map((row) => ({
      ...row,
      result: this.text().outcome[row.outcome],
      checkedOn: this.date(row.verifiedOn),
    })),
  );

  protected readonly next = computed(() => {
    const id = nextAvailable(
      this.id(),
      (candidate) => findExperiment(candidate) !== undefined,
    );
    if (id) {
      return {
        link: ['/', this.locale(), 'lab', id],
        label: fill(this.text().next, { title: this.text().technique[id] }),
      };
    }
    return isLastStep(this.id())
      ? { link: ['/', this.locale(), 'dossier'], label: this.text().toDossier }
      : null;
  });

  private codeLabel(label: ShownCode['label']): string {
    const text = this.text();
    return {
      browser: text.codeBrowser,
      server: text.codeServer,
      tracker: text.codeTracker,
    }[label];
  }

  private date(day: IsoDate): string {
    return new Intl.DateTimeFormat(FORMAT_LOCALE[this.locale()], {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(new Date(day));
  }
}
