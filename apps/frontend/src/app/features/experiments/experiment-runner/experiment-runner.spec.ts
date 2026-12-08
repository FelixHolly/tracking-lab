import {
  ChangeDetectionStrategy,
  Component,
  input,
  provideZonelessChangeDetection,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DossierStore } from '../../../core/dossier/dossier-store';
import { ETAG_CONTENT_DE } from '../etag/etag.content.de';
import { ETAG_CONTENT_EN } from '../etag/etag.content.en';
import { ETAG_DEFINITION } from '../etag/etag.definition';
import {
  Collector,
  CollectorContext,
  ExperimentContent,
  ExperimentDefinition,
  ExperimentResult,
  RegistryEntry,
} from '../experiment.model';
import { LEAVE_PAGE } from '../leave-page';
import { ExperimentRunner } from './experiment-runner';

@Component({
  template: '<p class="stub-readout">{{ result().outcome.reason }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StubReadout {
  readonly result = input.required<ExperimentResult<unknown>>();
  readonly content = input.required<ExperimentContent>();
}

@Component({ template: '' })
class Blank {}

const EXPOSED: ExperimentResult<unknown> = {
  outcome: { kind: 'exposed', reason: 'recognised' },
  readout: {},
  facts: [
    { category: 'identifier', key: 'cache-identifier', value: 'abcd...' },
  ],
  state: { token: 'abcd' },
};

const FAILED: ExperimentResult<unknown> = {
  outcome: { kind: 'failed', reason: 'request-failed' },
  readout: null,
  facts: [],
  state: {},
};

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => (resolve = done));
  return { promise, resolve };
}

describe('ExperimentRunner', () => {
  let contexts: CollectorContext[];
  let fixture: ComponentFixture<ExperimentRunner>;
  let left: string[];

  beforeEach(() => {
    sessionStorage.clear();
    contexts = [];
    left = [];
  });

  afterEach(() => vi.useRealTimers());

  function entryWith(
    collect: Collector<unknown>,
    definition: ExperimentDefinition = ETAG_DEFINITION,
  ): RegistryEntry {
    return {
      definition,
      content: {
        en: async () => ETAG_CONTENT_EN,
        de: async () => ETAG_CONTENT_DE,
      },
      load: async () => ({
        collect: (context) => {
          contexts.push(context);
          return collect(context);
        },
        readout: StubReadout,
        cleanup: async () => undefined,
      }),
      shownCode: async () => [],
    };
  }

  async function render(
    entry: RegistryEntry,
    inputs: Record<string, unknown> = {},
    startUrl = '/en/lab/etag',
  ): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '**', component: Blank }]),
        { provide: LEAVE_PAGE, useValue: (url: string) => left.push(url) },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(startUrl);
    fixture = TestBed.createComponent(ExperimentRunner);
    fixture.componentRef.setInput('entry', entry);
    fixture.componentRef.setInput('content', ETAG_CONTENT_EN);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  function button(host: HTMLElement): HTMLButtonElement {
    const found = host.querySelector('button');
    if (!found) {
      throw new Error('the runner has no button');
    }
    return found;
  }

  async function press(host: HTMLElement): Promise<void> {
    button(host).click();
    await settle();
  }

  async function settle(): Promise<void> {
    await new Promise((done) => setTimeout(done));
    await fixture.whenStable();
  }

  it('shows the disclosure before anything runs', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    const lines = [...host.querySelectorAll('.disclosure li')].map((line) =>
      line.textContent?.trim(),
    );
    expect(host.querySelector('.disclosure h2')?.textContent).toBe(
      'If you press the button',
    );
    expect(lines).toEqual([
      ...ETAG_CONTENT_EN.disclosure,
      'Our server keeps it for at most 60 minutes.',
      'Nothing leaves this site.',
    ]);
    expect(contexts).toEqual([]);
    expect(host.getAttribute('data-outcome')).toBeNull();
  });

  it('omits the server and site lines when the definition says so', async () => {
    const host = await render(
      entryWith(async () => EXPOSED, {
        ...ETAG_DEFINITION,
        disclosure: {
          storesInBrowser: true,
          storesOnServer: false,
          leavesLabDomain: true,
        },
      }),
    );
    expect(host.querySelectorAll('.disclosure li').length).toBe(
      ETAG_CONTENT_EN.disclosure.length,
    );
  });

  it('enables the button once the page is interactive', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    expect(button(host).disabled).toBe(false);
    expect(button(host).textContent?.trim()).toBe('Run this on my browser');
    expect(host.textContent).not.toContain('The experiments need JavaScript');
  });

  it('uses the given label for the first run', async () => {
    const host = await render(
      entryWith(async () => EXPOSED),
      {
        runLabel: 'Show me what this site can see',
      },
    );
    expect(button(host).textContent?.trim()).toBe(
      'Show me what this site can see',
    );
  });

  it('pressing runs the collector once and shows the readout', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    await press(host);
    expect(contexts.length).toBe(1);
    expect(host.getAttribute('data-outcome')).toBe('exposed');
    expect(host.querySelector('.stub-readout')?.textContent).toBe('recognised');
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'Worked on your browser',
    );
    expect(host.textContent).toContain(ETAG_CONTENT_EN.followUp);
    expect(button(host).textContent?.trim()).toBe('Check again');
  });

  it('records the result in the dossier', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    await press(host);
    const entry = TestBed.inject(DossierStore).entryFor('etag');
    expect(entry).toMatchObject({
      techniqueId: 'etag',
      step: 6,
      outcome: 'exposed',
      facts: EXPOSED.facts,
      state: { token: 'abcd' },
    });
    expect(Number.isNaN(Date.parse(entry?.ranAt ?? ''))).toBe(false);
  });

  it('passes the stored state to the next run', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    await press(host);
    await press(host);
    expect(contexts.map((context) => context.state)).toEqual([
      {},
      { token: 'abcd' },
    ]);
  });

  it('ignores a second press during a run', async () => {
    const pending = deferred<ExperimentResult<unknown>>();
    const host = await render(entryWith(() => pending.promise));
    await press(host);
    await press(host);
    expect(contexts.length).toBe(1);
    expect(button(host).getAttribute('aria-busy')).toBe('true');
    pending.resolve(EXPOSED);
    await settle();
    expect(host.getAttribute('data-outcome')).toBe('exposed');
    expect(button(host).getAttribute('aria-busy')).toBeNull();
  });

  it('shows the failed text and records nothing after a failed run', async () => {
    const host = await render(entryWith(async () => FAILED));
    await press(host);
    expect(host.getAttribute('data-outcome')).toBe('failed');
    expect(host.textContent).toContain('That did not work.');
    expect(host.querySelector('.stub-readout')).toBeNull();
    expect(TestBed.inject(DossierStore).entries()).toEqual([]);
    expect(button(host).disabled).toBe(false);
    expect(button(host).textContent?.trim()).toBe('Run this on my browser');
  });

  it('counts a collector that throws as failed', async () => {
    const host = await render(
      entryWith(async () => {
        throw new Error('broken');
      }),
    );
    await press(host);
    expect(host.getAttribute('data-outcome')).toBe('failed');
    expect(TestBed.inject(DossierStore).entries()).toEqual([]);
  });

  it('counts a technique that cannot be loaded as failed', async () => {
    const entry = entryWith(async () => EXPOSED);
    const host = await render({
      ...entry,
      load: async () => {
        throw new Error('offline');
      },
    });
    await press(host);
    expect(host.getAttribute('data-outcome')).toBe('failed');
  });

  it('aborts a run after ten seconds', async () => {
    const host = await render(
      entryWith(() => new Promise<ExperimentResult<unknown>>(() => undefined)),
    );
    vi.useFakeTimers();
    button(host).click();
    await vi.advanceTimersByTimeAsync(9999);
    expect(contexts[0].signal.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(contexts[0].signal.aborted).toBe(true);
  });

  it('counts a technique that never loads as failed after ten seconds', async () => {
    const entry = entryWith(async () => EXPOSED);
    const host = await render({
      ...entry,
      load: () => new Promise(() => undefined),
    });
    vi.useFakeTimers();
    button(host).click();
    await vi.advanceTimersByTimeAsync(10_000);
    fixture.detectChanges();
    expect(host.getAttribute('data-outcome')).toBe('failed');
    expect(button(host).getAttribute('aria-busy')).toBeNull();
  });

  it('starts fresh when the page shows another technique', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    await press(host);
    fixture.componentRef.setInput(
      'entry',
      entryWith(async () => EXPOSED, {
        ...ETAG_DEFINITION,
        id: 'canvas-fingerprint',
      }),
    );
    await fixture.whenStable();
    expect(host.getAttribute('data-outcome')).toBeNull();
    expect(host.querySelector('.stub-readout')).toBeNull();
    expect(button(host).textContent?.trim()).toBe('Run this on my browser');
  });

  it('shows the earlier outcome from the dossier', async () => {
    sessionStorage.setItem(
      'dossier',
      JSON.stringify([
        {
          techniqueId: 'etag',
          step: 6,
          ranAt: '2026-12-07T10:15:00.000Z',
          outcome: 'protected',
          facts: [],
          state: {},
        },
      ]),
    );
    const host = await render(entryWith(async () => EXPOSED));
    const earlier = host.querySelector('.earlier');
    expect(earlier?.textContent).toContain('Stopped by your browser');
    expect(earlier?.querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-12-07T10:15:00.000Z',
    );
    expect(host.getAttribute('data-outcome')).toBeNull();
  });

  it('keeps its result when the locale changes', async () => {
    const host = await render(entryWith(async () => EXPOSED));
    await press(host);
    await TestBed.inject(Router).navigateByUrl('/de/lab/etag');
    fixture.componentRef.setInput('content', ETAG_CONTENT_DE);
    await fixture.whenStable();
    expect(host.getAttribute('data-outcome')).toBe('exposed');
    expect(host.textContent).toContain('Hat in deinem Browser funktioniert');
    expect(button(host).textContent?.trim()).toBe('Noch einmal prüfen');
  });

  describe('trips', () => {
    const RUN = 'k3f9Qw2LxT0aBc8dEfGhIj';
    const TRIP_URL = 'https://news.localhost/article?run=' + RUN;
    const LEAVING: ExperimentResult<unknown> = {
      outcome: { kind: 'inconclusive', reason: 'trip-underway' },
      readout: null,
      facts: [],
      state: { run: RUN },
      continueAt: TRIP_URL,
    };
    const hold = (run: string) =>
      sessionStorage.setItem('held-runs', JSON.stringify({ etag: { run } }));
    const returned = (entry: RegistryEntry, run: string) =>
      render(entry, { returnedRun: run }, `/en/lab/etag?run=${run}&x=1`);

    it('leaves for a trip', async () => {
      const host = await render(entryWith(async () => LEAVING));
      await press(host);
      const dossier = TestBed.inject(DossierStore);
      expect(left).toEqual([TRIP_URL]);
      expect(dossier.heldRun('etag')).toEqual({ run: RUN });
      expect(dossier.entries()).toEqual([]);
      expect(host.getAttribute('data-outcome')).toBeNull();
      expect(button(host).getAttribute('aria-busy')).toBeNull();
      await press(host);
      expect(contexts).toHaveLength(2);
    });

    it('picks up the result on return', async () => {
      hold(RUN);
      const host = await returned(
        entryWith(async () => ({ ...EXPOSED, state: {} })),
        RUN,
      );
      await settle();
      const dossier = TestBed.inject(DossierStore);
      expect(contexts).toHaveLength(1);
      expect(contexts[0].state).toEqual({ run: RUN });
      expect(contexts[0].returnedRun).toBe(RUN);
      expect(host.getAttribute('data-outcome')).toBe('exposed');
      expect(dossier.entryFor('etag')?.outcome).toBe('exposed');
      expect(dossier.heldRun('etag')).toBeUndefined();
      expect(TestBed.inject(Router).url).toBe('/en/lab/etag');
      expect(left).toEqual([]);
    });

    it('does nothing for a run this tab did not start', async () => {
      const host = await returned(
        entryWith(async () => EXPOSED),
        RUN,
      );
      await settle();
      expect(contexts).toEqual([]);
      expect(host.getAttribute('data-outcome')).toBeNull();
      expect(TestBed.inject(Router).url).toBe('/en/lab/etag');
    });

    it('does nothing for a run other than the held one', async () => {
      hold('AAAAAAAAAAAAAAAAAAAAAA');
      await returned(
        entryWith(async () => EXPOSED),
        RUN,
      );
      await settle();
      expect(contexts).toEqual([]);
      expect(TestBed.inject(DossierStore).heldRun('etag')).toEqual({
        run: 'AAAAAAAAAAAAAAAAAAAAAA',
      });
    });

    it('keeps the held run when the result cannot be fetched', async () => {
      hold(RUN);
      const host = await returned(
        entryWith(async () => FAILED),
        RUN,
      );
      await settle();
      expect(host.getAttribute('data-outcome')).toBe('failed');
      expect(host.textContent).toContain('That did not work.');
      expect(TestBed.inject(DossierStore).heldRun('etag')).toEqual({
        run: RUN,
      });
    });

    it('a new press hands the held run to the collector', async () => {
      hold(RUN);
      const host = await render(entryWith(async () => LEAVING));
      await press(host);
      expect(contexts[0].state).toEqual({ run: RUN });
      expect(contexts[0].returnedRun).toBeNull();
    });

    it("passes the page's locale to the collector", async () => {
      const host = await render(
        entryWith(async () => EXPOSED),
        {},
        '/de/lab/etag',
      );
      await press(host);
      expect(contexts[0].locale).toBe('de');
    });

    it('keeps an earlier result when a new trip is abandoned', async () => {
      const host = await render(entryWith(async () => LEAVING));
      const dossier = TestBed.inject(DossierStore);
      dossier.record({
        techniqueId: 'etag',
        step: 6,
        ranAt: '2026-12-08T10:00:00.000Z',
        outcome: 'exposed',
        facts: [],
        state: {},
      });
      await press(host);
      expect(dossier.entryFor('etag')?.outcome).toBe('exposed');
      expect(dossier.entries()).toHaveLength(1);
      expect(dossier.heldRun('etag')).toEqual({ run: RUN });
    });
  });
});
