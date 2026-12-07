import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SiteHeader } from './site-header';

@Component({ template: '<app-site-header />', imports: [SiteHeader] })
class Host {}

describe('SiteHeader', () => {
  async function render(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Host }])],
    });
    const harness = await RouterTestingHarness.create(url);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('links to the same page in both languages', async () => {
    const host = await render('/en/lab/etag');
    const links = [...host.querySelectorAll<HTMLAnchorElement>('a[hreflang]')];
    expect(
      links.map((link) => [link.hreflang, link.getAttribute('href')]),
    ).toEqual([
      ['en', '/en/lab/etag'],
      ['de', '/de/lab/etag'],
    ]);
  });

  it('marks exactly the current language', async () => {
    const host = await render('/de/lab');
    const current = host.querySelectorAll('a[hreflang][aria-current="true"]');
    expect(current.length).toBe(1);
    expect((current[0] as HTMLAnchorElement).hreflang).toBe('de');
  });

  it('links the site name to the home page and offers the dossier', async () => {
    const host = await render('/de/lab');
    expect(host.querySelector('a.site-name')?.getAttribute('href')).toBe('/de');
    expect(host.querySelector('a.dossier-link')?.getAttribute('href')).toBe(
      '/de/dossier',
    );
  });
});
