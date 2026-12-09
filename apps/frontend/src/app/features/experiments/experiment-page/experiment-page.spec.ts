import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';
import { ETAG_DEFINITION } from '../etag/etag.definition';
import { withoutExperiment } from '../testing/without-experiment';

describe('ExperimentPage', () => {
  let harness: RouterTestingHarness;

  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  it('changes language in place', async () => {
    await open('/en/lab/etag');
    await harness.navigateByUrl('/de/lab/etag');
    await harness.fixture.whenStable();
    const page = harness.routeNativeElement as HTMLElement;
    expect(page.querySelector('.technical-name')?.textContent).toBe(
      'ETag-Tracking',
    );
    expect(page.querySelector('summary')?.textContent?.trim()).toBe(
      'So funktioniert es, mit dem Code',
    );
  });

  it('shows step, act, title and technical name', async () => {
    const page = await open('/en/lab/etag');
    expect(page.querySelector('.path')?.textContent).toContain('Step 6 of 8');
    expect(page.querySelector('.path')?.textContent).toContain(
      'Why deleting cookies is not enough',
    );
    expect(page.querySelector('h1')?.textContent).toBe(
      'An identifier without a cookie',
    );
    expect(page.querySelector('.technical-name')?.textContent).toBe(
      'ETag tracking',
    );
  });

  it('marks the current step among the eight', async () => {
    const page = await open('/en/lab/etag');
    const steps = [...page.querySelectorAll('.path li:not(.gap)')];
    expect(steps.length).toBe(8);
    expect(steps.findIndex((step) => step.classList.contains('here'))).toBe(5);
  });

  it('renders the three sections as details', async () => {
    const page = await open('/en/lab/etag');
    const summaries = [...page.querySelectorAll('details > summary')].map(
      (summary) => summary.textContent?.trim(),
    );
    expect(summaries).toEqual([
      'How it works, with the code',
      'Who uses this',
      'How to protect yourself',
    ]);
  });

  it('lists the sources of every claim', async () => {
    const page = await open('/en/lab/etag');
    const claims = [...page.querySelectorAll('.claim')];
    expect(claims.length).toBe(2);
    for (const claim of claims) {
      expect(claim.querySelectorAll('.source a').length).toBeGreaterThan(0);
    }
    const source = claims[0].querySelector('.source');
    const link = source?.querySelector('a');
    expect(link?.getAttribute('href')).toBe(ETAG_DEFINITION.sources[0].url);
    expect(link?.getAttribute('rel')).toBe('noreferrer');
    expect(source?.textContent).toContain('SSRN');
    expect(source?.textContent).toContain('published 29 July 2011');
    expect(source?.textContent).toContain('read 7 December 2026');
  });

  it('shows the source files after the explanation', async () => {
    const page = await open('/en/lab/etag');
    const captions = [
      ...page.querySelectorAll('details:first-of-type figcaption'),
    ].map((caption) => caption.textContent?.trim());
    expect(captions).toEqual([
      'Runs in your browser: etag.collector.ts',
      'Runs on our server: EtagService.java',
    ]);
    expect(page.querySelector('details pre code')?.textContent).toContain(
      'export const collectEtag',
    );
  });

  it('leads on to the dossier after the last step', async () => {
    const page = await open('/en/lab/canvas-fingerprint');
    const onward = page.querySelector('a.onward');
    expect(onward?.textContent?.trim()).toBe('See your dossier');
    expect(onward?.getAttribute('href')).toBe('/en/dossier');
  });

  it('omits the link when the next step is not built yet', async () => {
    await withoutExperiment('canvas-fingerprint', async () => {
      const page = await open('/en/lab/cookie-respawning');
      expect(page.querySelector('a.onward')).toBeNull();
    });
  });

  it('links to the next available step', async () => {
    const page = await open('/en/lab/etag');
    const next = page.querySelector('a.onward');
    expect(next?.textContent?.trim()).toBe('Next: The cookie that comes back');
    expect(next?.getAttribute('href')).toBe('/en/lab/cookie-respawning');
  });

  it('renders in German', async () => {
    const page = await open('/de/lab/etag');
    expect(page.querySelector('.path')?.textContent).toContain(
      'Schritt 6 von 8',
    );
    expect(page.querySelector('.technical-name')?.textContent).toBe(
      'ETag-Tracking',
    );
    expect(page.querySelector('.source')?.textContent).toContain(
      'veröffentlicht am 29. Juli 2011',
    );
  });

  it('shows the not-found page for an unknown technique', async () => {
    const page = await open('/en/lab/nope');
    expect(page.textContent).toContain('This page does not exist');
  });

  it('shows the not-found page for a technique that is not built yet', async () => {
    await withoutExperiment('canvas-fingerprint', async () => {
      const page = await open('/de/lab/canvas-fingerprint');
      expect(page.textContent).toContain('Diese Seite gibt es nicht');
    });
  });

  it('hands the run in the address to the runner, which clears the address', async () => {
    const { Router } = await import('@angular/router');
    await open('/en/lab/etag?run=k3f9Qw2LxT0aBc8dEfGhIj');
    await new Promise((done) => setTimeout(done));
    await harness.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/en/lab/etag');
  });

  it('captions a tracker file with the tracker text', async () => {
    const page = await open('/en/lab/third-party-cookie');
    const captions = [
      ...page.querySelectorAll('details:first-of-type figcaption'),
    ].map((caption) => caption.textContent?.trim());
    expect(captions).toEqual([
      'Runs in your browser: third-party-cookie.collector.ts',
      'Runs on the other sites, loaded from the tracker: third-party-cookie.js',
      'Runs on our server: ThirdPartyCookieService.java',
    ]);
  });
});
