import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';
import { SOURCE_URL } from '../../../core/config/site';

describe('AboutPage', () => {
  async function open(url: string): Promise<RouterTestingHarness> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness;
  }

  const page = (harness: RouterTestingHarness) =>
    harness.routeNativeElement as HTMLElement;

  const hrefs = (host: HTMLElement) =>
    [...host.querySelectorAll('a')].map((link) => link.getAttribute('href'));

  it('says why the site exists', async () => {
    const about = page(await open('/en/about'));
    expect(about.querySelector('h1')?.textContent).toBe('About this site');
    expect(about.querySelector('.lead')?.textContent).toContain(
      'Few have seen it.',
    );
  });

  it('lists the nine rules the site holds itself to', async () => {
    const about = page(await open('/en/about'));
    const rules = about.querySelectorAll('ol > li');
    expect(rules.length).toBe(9);
    expect(rules[0].textContent).toContain('Before you press a button');
    expect(rules[8].textContent).toContain(
      'the tracker do nothing for a visitor',
    );
  });

  it('links the source code', async () => {
    expect(hrefs(page(await open('/en/about')))).toContain(SOURCE_URL);
  });

  it('credits the location data as its licence requires', async () => {
    const about = page(await open('/en/about'));
    expect(about.textContent).toContain('CC BY 4.0');
    expect(hrefs(about)).toContain('https://db-ip.com');
  });

  it('is written in German too', async () => {
    const about = page(await open('/de/about'));
    expect(about.querySelector('h1')?.textContent).toBe('Über diese Website');
    expect(about.querySelectorAll('ol > li').length).toBe(9);
  });

  it('changes language without a reload', async () => {
    const harness = await open('/en/about');
    await harness.navigateByUrl('/de/about');
    await harness.fixture.whenStable();
    expect(page(harness).querySelector('h1')?.textContent).toBe(
      'Über diese Website',
    );
  });

  it('titles the tab', async () => {
    await open('/en/about');
    expect(document.title).toBe('About - Tracking Lab');
  });
});
