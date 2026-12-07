import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Type,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { FORMAT_LOCALE } from '../../../core/i18n/locale';
import { LocaleService } from '../../../core/i18n/locale.service';
import {
  ExperimentContent,
  ExperimentResult,
  RegistryEntry,
} from '../experiment.model';
import { stepOf } from '../lab-path';

const TIMEOUT_MS = 10_000;

const FAILED: ExperimentResult<unknown> = {
  outcome: { kind: 'failed', reason: 'request-failed' },
  readout: null,
  facts: [],
  state: {},
};

@Component({
  selector: 'app-experiment-runner',
  imports: [NgComponentOutlet],
  templateUrl: './experiment-runner.html',
  styleUrl: './experiment-runner.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.data-outcome]': 'outcomeKind()' },
})
export class ExperimentRunner {
  readonly entry = input.required<RegistryEntry>();
  readonly content = input.required<ExperimentContent>();
  readonly runLabel = input<string>();

  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);

  protected readonly text = this.localeService.text;
  protected readonly interactive = signal(false);
  protected readonly running = signal(false);

  private readonly result = signal<ExperimentResult<unknown> | null>(null);
  private readonly readout = signal<Type<unknown> | null>(null);

  protected readonly outcomeKind = computed(
    () => this.result()?.outcome.kind ?? null,
  );

  protected readonly disclosureLines = computed(() => {
    const { storesOnServer, leavesLabDomain } =
      this.entry().definition.disclosure;
    return [
      ...this.content().disclosure,
      ...(storesOnServer ? [this.text().serverKeeps] : []),
      ...(leavesLabDomain ? [] : [this.text().staysOnSite]),
    ];
  });

  protected readonly label = computed(() => {
    const kind = this.outcomeKind();
    return kind !== null && kind !== 'failed'
      ? this.text().checkAgain
      : (this.runLabel() ?? this.text().run);
  });

  protected readonly shown = computed(() => {
    const result = this.result();
    const component = this.readout();
    return result && component && result.outcome.kind !== 'failed'
      ? { component, inputs: { result, content: this.content() } }
      : null;
  });

  protected readonly earlier = computed(() => {
    const entry = this.dossier.entryFor(this.entry().definition.id);
    if (!entry || this.result()) {
      return null;
    }
    return {
      outcome: this.text().outcome[entry.outcome],
      ranAt: entry.ranAt,
      time: new Intl.DateTimeFormat(
        FORMAT_LOCALE[this.localeService.locale()],
        {
          hour: '2-digit',
          minute: '2-digit',
        },
      ).format(new Date(entry.ranAt)),
    };
  });

  constructor() {
    afterNextRender(() => this.interactive.set(true));
  }

  protected async run(): Promise<void> {
    if (this.running()) {
      return;
    }
    this.running.set(true);
    const id = this.entry().definition.id;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
    try {
      const technique = await this.entry().load();
      const result = await Promise.race([
        technique.collect({
          fetch: globalThis.fetch.bind(globalThis),
          state: this.dossier.entryFor(id)?.state ?? {},
          signal: abort.signal,
        }),
        aborted(abort.signal),
      ]);
      this.readout.set(technique.readout);
      this.result.set(result);
      this.dossier.record({
        techniqueId: id,
        step: stepOf(id),
        ranAt: new Date().toISOString(),
        outcome: result.outcome.kind,
        facts: result.facts,
        state: result.state,
      });
    } catch {
      this.result.set(FAILED);
    } finally {
      clearTimeout(timer);
      this.running.set(false);
    }
  }
}

function aborted(signal: AbortSignal): Promise<never> {
  return new Promise((_resolve, reject) =>
    signal.addEventListener('abort', () => reject(new Error('timed out')), {
      once: true,
    }),
  );
}
