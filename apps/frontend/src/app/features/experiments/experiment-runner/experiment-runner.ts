import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Type,
  afterNextRender,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { RunsInFlight } from '../../../core/dossier/runs-in-flight';
import { FORMAT_LOCALE } from '../../../core/i18n/locale';
import { LocaleService } from '../../../core/i18n/locale.service';
import { TechniqueId } from '../../../core/techniques/technique-id';
import { disclosureLines } from '../disclosure-lines';
import {
  ExperimentContent,
  ExperimentResult,
  RegistryEntry,
} from '../experiment.model';
import { stepOf } from '../lab-path';
import { LEAVE_PAGE } from '../leave-page';

const TIMEOUT_MS = 10_000;

const FAILED: ExperimentResult<unknown> = {
  outcome: { kind: 'failed', reason: 'request-failed' },
  readout: null,
  facts: [],
  state: {},
};

interface ShownRun {
  result: ExperimentResult<unknown>;
  readout: Type<unknown> | null;
}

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
  readonly returnedRun = input<string | null>(null);

  private readonly dossier = inject(DossierStore);
  private readonly localeService = inject(LocaleService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly leavePage = inject(LEAVE_PAGE);
  private readonly runsInFlight = inject(RunsInFlight);
  private readonly runButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('runButton');

  protected readonly text = this.localeService.text;
  protected readonly interactive = signal(false);
  // Null stands for the run button, a name for the further step that was pressed.
  private readonly pressed = signal<{ action: string | null } | null>(null);
  protected readonly running = computed(() => this.pressed() !== null);
  protected readonly runBusy = computed(() => this.pressed()?.action === null);
  protected readonly furtherBusy = computed(
    () => typeof this.pressed()?.action === 'string',
  );

  // The router reuses this component from one technique to the next; a result belongs to one of them.
  private readonly shownRun = linkedSignal<TechniqueId, ShownRun | null>({
    source: () => this.entry().definition.id,
    computation: () => null,
  });
  private readonly result = computed(() => this.shownRun()?.result ?? null);

  protected readonly outcomeKind = computed(
    () => this.result()?.outcome.kind ?? null,
  );

  protected readonly disclosureLines = computed(() =>
    disclosureLines(this.entry().definition, this.content(), this.text()),
  );

  protected readonly label = computed(() => {
    const kind = this.outcomeKind();
    return kind !== null && kind !== 'failed'
      ? (this.content().again ?? this.text().checkAgain)
      : (this.runLabel() ?? this.text().run);
  });

  protected readonly offered = computed(() => {
    const result = this.result();
    const name = result?.outcome.kind === 'failed' ? undefined : result?.offers;
    const text = name ? this.content().actions?.[name] : undefined;
    return name && text ? { name, ...text } : null;
  });

  protected readonly shown = computed(() => {
    const run = this.shownRun();
    return run?.readout && run.result.outcome.kind !== 'failed'
      ? {
          component: run.readout,
          inputs: { result: run.result, content: this.content() },
        }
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
    afterNextRender(() => {
      this.interactive.set(true);
      this.pickUpTrip();
    });
  }

  // Runs without a press, which is only right for a trip that a press in this tab started.
  private pickUpTrip(): void {
    const returned = this.returnedRun();
    if (returned === null) {
      return;
    }
    const held = this.dossier.heldRun(this.entry().definition.id);
    if (held?.['run'] === returned) {
      void this.run(returned);
    }
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  protected run(
    returnedRun: string | null = null,
    action: string | null = null,
  ): Promise<void> {
    if (this.running()) {
      return Promise.resolve();
    }
    this.pressed.set({ action });
    return this.runsInFlight.track(this.perform(returnedRun, action));
  }

  private async perform(
    returnedRun: string | null,
    action: string | null,
  ): Promise<void> {
    const id = this.entry().definition.id;
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
    try {
      const timedOut = aborted(abort.signal);
      const technique = await Promise.race([this.entry().load(), timedOut]);
      const result = await Promise.race([
        technique.collect({
          fetch: globalThis.fetch.bind(globalThis),
          state:
            this.dossier.heldRun(id) ?? this.dossier.entryFor(id)?.state ?? {},
          signal: abort.signal,
          locale: this.localeService.locale(),
          returnedRun,
          action,
        }),
        timedOut,
      ]);
      if (this.entry().definition.id !== id) {
        return;
      }
      if (result.continueAt !== undefined) {
        this.dossier.holdRun(id, result.state);
        // Held but not started: forgetting takes the run off the server in a moment.
        if (!this.runsInFlight.forgetting) {
          this.leavePage(result.continueAt);
        }
        return;
      }
      if (returnedRun !== null && result.outcome.kind !== 'failed') {
        this.dossier.releaseRun(id);
      }
      this.shownRun.set({ result, readout: technique.readout });
      if (result.outcome.kind === 'failed' && result.remember) {
        this.dossier.remember(id, result.remember);
      }
      this.dossier.record({
        techniqueId: id,
        step: stepOf(id),
        ranAt: new Date().toISOString(),
        outcome: result.outcome.kind,
        facts: result.facts,
        state: result.state,
      });
    } catch {
      if (this.entry().definition.id === id) {
        this.shownRun.set({ result: FAILED, readout: null });
      }
    } finally {
      clearTimeout(timer);
      this.pressed.set(null);
      // The pressed button is about to leave the page; focus must not be left on nothing.
      if (
        action !== null &&
        this.entry().definition.id === id &&
        this.offered() === null
      ) {
        this.runButton().nativeElement.focus();
      }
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
