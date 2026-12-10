import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SOURCE_URL } from '../../config/site';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  async function render(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }])],
    });
    await RouterTestingHarness.create(url);
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const links = (footer: HTMLElement) =>
    [...footer.querySelectorAll('nav a')].map((link) => [
      link.textContent?.trim(),
      link.getAttribute('href'),
    ]);

  it('says where the data is kept', async () => {
    expect((await render('/en')).textContent).toContain(
      'Kept in this tab only.',
    );
  });

  it('links the pages about the site and the source code', async () => {
    const footer = await render('/en/lab');
    expect(footer.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'About this site',
    );
    expect(links(footer)).toEqual([
      ['About', '/en/about'],
      ['Privacy', '/en/privacy'],
      ['Source code', SOURCE_URL],
    ]);
  });

  it('marks the link of the page the visitor is on', async () => {
    const footer = await render('/en/privacy');
    const current = [...footer.querySelectorAll('nav a')].map((link) =>
      link.getAttribute('aria-current'),
    );
    expect(current).toEqual([null, 'page', null]);
  });

  it('keeps the language of the page', async () => {
    expect(links(await render('/de/lab'))).toEqual([
      ['Über diese Website', '/de/about'],
      ['Datenschutz', '/de/privacy'],
      ['Quellcode', SOURCE_URL],
    ]);
  });
});
