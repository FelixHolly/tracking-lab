import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';
import { withoutExperiment } from '../testing/without-experiment';

describe('LabPage', () => {
  beforeEach(() => sessionStorage.clear());

  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  const texts = (page: HTMLElement, selector: string) =>
    [...page.querySelectorAll(selector)].map((node) =>
      node.textContent?.trim(),
    );

  it('lists eight steps in three acts', async () => {
    const page = await open('/en/lab');
    expect(page.querySelector('h1')?.textContent).toBe('The lab');
    expect(texts(page, 'h2')).toEqual([
      'What every site sees',
      'Who else is watching',
      'Why deleting cookies is not enough',
    ]);
    const steps = page.querySelectorAll('ol > li');
    expect(steps.length).toBe(8);
    expect(steps[5].textContent).toContain('An identifier without a cookie');
  });

  it('continues the numbering across the acts', async () => {
    const page = await open('/en/lab');
    const starts = [...page.querySelectorAll('ol')].map((list) =>
      list.getAttribute('start'),
    );
    expect(starts).toEqual(['1', '3', '6']);
  });

  it('links all eight steps', async () => {
    const page = await open('/en/lab');
    const links = [...page.querySelectorAll('ol > li')].map((step) =>
      step.querySelector('a')?.getAttribute('href'),
    );
    expect(links).toEqual([
      '/en/lab/request-data',
      '/en/lab/first-party-storage',
      '/en/lab/tracking-pixel',
      '/en/lab/third-party-cookie',
      '/en/lab/link-decoration',
      '/en/lab/etag',
      '/en/lab/cookie-respawning',
      '/en/lab/canvas-fingerprint',
    ]);
    expect(page.textContent).not.toContain('In preparation');
  });

  it('links only the steps that exist', async () => {
    await withoutExperiment('canvas-fingerprint', async () => {
      const page = await open('/en/lab');
      const steps = page.querySelectorAll('ol > li');
      expect(steps[5].querySelector('a')?.getAttribute('href')).toBe(
        '/en/lab/etag',
      );
      expect(steps[7].querySelector('a')).toBeNull();
      expect(steps[7].textContent).toContain('Nothing stored at all');
      expect(steps[7].textContent).toContain('In preparation');
    });
  });

  it('shows the outcome of steps already run', async () => {
    sessionStorage.setItem(
      'dossier',
      JSON.stringify([
        {
          techniqueId: 'etag',
          step: 6,
          ranAt: '2026-12-07T10:15:00.000Z',
          outcome: 'exposed',
          facts: [],
          state: {},
        },
      ]),
    );
    const page = await open('/en/lab');
    const steps = page.querySelectorAll('ol > li');
    expect(steps[5].textContent).toContain('Worked on your browser');
    expect(steps[5].textContent).not.toContain('In preparation');
  });

  it('renders in German', async () => {
    await withoutExperiment('canvas-fingerprint', async () => {
      const page = await open('/de/lab');
      expect(texts(page, 'h2')[0]).toBe('Was jede Website sieht');
      expect(page.querySelectorAll('ol > li')[7].textContent).toContain(
        'In Vorbereitung',
      );
    });
  });
});
