import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';
import { UI_TEXT } from '../../../core/i18n/ui-text';
import { disclosureLines } from '../disclosure-lines';
import { EXPERIMENTS } from '../experiment-registry';
import { LAB_PATH } from '../lab-path';

describe('PrivacyPage', () => {
  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  const texts = (host: Element, selector: string) =>
    [...host.querySelectorAll(selector)].map((node) =>
      node.textContent?.trim(),
    );

  const steps = LAB_PATH.flatMap((act) => act.steps);

  it('says what happens before any press', async () => {
    const page = await open('/en/privacy');
    expect(page.querySelector('h1')?.textContent).toBe('Privacy');
    expect(texts(page, 'h2')[0]).toBe('Before you press anything');
  });

  it('names the eight experiments in the order of the path', async () => {
    const page = await open('/en/privacy');
    expect(texts(page, '.experiment h3')).toEqual(
      steps.map((id) => UI_TEXT.en.technique[id]),
    );
    expect(
      [...page.querySelectorAll('.experiment h3 a')].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(steps.map((id) => `/en/lab/${id}`));
  });

  it.each(['en', 'de'] as const)(
    'shows for every experiment the lines of its run box (%s)',
    async (locale) => {
      const page = await open(`/${locale}/privacy`);
      const sections = page.querySelectorAll('.experiment');
      for (const [index, id] of steps.entries()) {
        const entry = EXPERIMENTS[id];
        if (!entry) {
          throw new Error(`${id} is not built`);
        }
        const content = await entry.content[locale]();
        expect(texts(sections[index], '.run-box li')).toEqual([
          ...disclosureLines(entry.definition, content, UI_TEXT[locale]),
        ]);
      }
    },
  );

  it('shows what the server keeps and what leaves the site', async () => {
    const page = await open('/en/privacy');
    const etag = page.querySelectorAll('.experiment')[steps.indexOf('etag')];
    expect(texts(etag, '.run-box li')).toContain(
      'Our server keeps it for at most 60 minutes.',
    );
    expect(texts(etag, '.run-box li')).toContain('Nothing leaves this site.');
  });

  it('shows the box of a second button under its experiment', async () => {
    const page = await open('/en/privacy');
    const canvas =
      page.querySelectorAll('.experiment')[steps.indexOf('canvas-fingerprint')];
    expect(canvas.querySelector('.further')?.textContent).toContain(
      'Can I be recognised?',
    );
    expect(canvas.querySelector('.further')?.textContent).toContain(
      'Sends the code of your picture and a random number for this tab to our server.',
    );
    const etag = page.querySelectorAll('.experiment')[steps.indexOf('etag')];
    expect(etag.querySelector('.further')).toBeNull();
  });

  it('says how long the server keeps a record and in what form', async () => {
    const page = await open('/en/privacy');
    const kept = [...page.querySelectorAll('app-prose-section')].find(
      (section) =>
        section.querySelector('h2')?.textContent === 'What our server keeps',
    );
    expect(kept?.textContent).toContain('at most 60 minutes');
    expect(kept?.textContent).toContain('keyed hash');
    expect(kept?.textContent).toContain('counts the requests per address');
  });

  it('names what forgetting cannot reach', async () => {
    const page = await open('/en/privacy');
    expect(page.textContent).toContain('It cannot reach two things');
    expect(page.textContent).toContain(
      'cookies set by the news site, the shop and the tracker',
    );
  });

  it('is written in German too', async () => {
    const page = await open('/de/privacy');
    expect(page.querySelector('h1')?.textContent).toBe('Datenschutz');
    expect(texts(page, '.experiment h3')).toEqual(
      steps.map((id) => UI_TEXT.de.technique[id]),
    );
  });

  it('titles the tab', async () => {
    await open('/en/privacy');
    expect(document.title).toBe('Privacy - Tracking Lab');
  });
});
