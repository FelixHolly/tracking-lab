import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';
import {
  ETAG_ENTRY,
  REQUEST_ENTRY,
  seedDossier,
} from '../../../core/dossier/dossier-testing';

describe('DossierPage', () => {
  beforeEach(() => sessionStorage.clear());

  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  const headings = (page: HTMLElement) =>
    [...page.querySelectorAll('.folder h2')].map((heading) =>
      heading.textContent?.trim(),
    );

  it('points to the first experiment while empty', async () => {
    const page = await open('/en/dossier');
    expect(page.querySelector('h1')?.textContent).toBe('Your dossier');
    expect(page.textContent).toContain(
      'Nothing yet. Run the first experiment.',
    );
    expect(page.querySelector('a.onward')?.getAttribute('href')).toBe('/en');
    expect(page.querySelector('.folder')).toBeNull();
  });

  it('groups facts by category in order', async () => {
    seedDossier(ETAG_ENTRY, REQUEST_ENTRY);
    const page = await open('/en/dossier');
    expect(headings(page)).toEqual([
      'Where you are',
      'What you use',
      'How you are recognised',
    ]);
    const first = page.querySelector('.folder .fact');
    expect(first?.querySelector('dt')?.textContent?.trim()).toBe('IP address');
    expect(first?.querySelector('dd span')?.textContent).toBe('203.0.113.7');
  });

  it('links each fact to its experiment by step', async () => {
    seedDossier(ETAG_ENTRY, REQUEST_ENTRY);
    const page = await open('/en/dossier');
    const facts = [...page.querySelectorAll('.folder .fact')];
    const cache = facts.find((fact) =>
      fact.textContent?.includes('Cache number'),
    );
    const link = cache?.querySelector('a');
    expect(link?.textContent?.trim()).toBe('[6]');
    expect(link?.getAttribute('href')).toBe('/en/lab/etag');
    expect(link?.getAttribute('aria-label')).toBe('From step 6');
    expect(facts[0].querySelector('a')?.getAttribute('href')).toBe(
      '/en/lab/request-data',
    );
  });

  it('lists what the browser stopped as its own group', async () => {
    seedDossier({
      ...ETAG_ENTRY,
      outcome: 'protected',
      facts: [{ category: 'defence', key: 'cache-not-reused', value: '' }],
    });
    const page = await open('/en/dossier');
    expect(headings(page)).toEqual(['What your browser stopped']);
    expect(page.querySelector('.folder dt')?.textContent?.trim()).toBe(
      'Cache copy not reused',
    );
    expect(page.querySelector('.folder dd span')?.textContent).toBe('');
    expect(page.querySelector('.folder dd a')?.textContent?.trim()).toBe('[6]');
  });

  it('counts the entries in the subtitle', async () => {
    seedDossier(ETAG_ENTRY, REQUEST_ENTRY);
    const page = await open('/en/dossier');
    expect(page.querySelector('.lead')?.textContent).toContain(
      'after 2 of 8 experiments',
    );
  });

  it('renders in German', async () => {
    seedDossier(ETAG_ENTRY);
    const page = await open('/de/dossier');
    expect(page.querySelector('h1')?.textContent).toBe('Dein Dossier');
    expect(headings(page)).toEqual(['Woran man dich erkennt']);
    expect(page.querySelector('.folder a')?.getAttribute('aria-label')).toBe(
      'Aus Schritt 6',
    );
  });
});
