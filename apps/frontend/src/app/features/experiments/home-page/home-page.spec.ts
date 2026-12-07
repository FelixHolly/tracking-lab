import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from '../../../app.routes';

describe('HomePage', () => {
  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter(appRoutes, withComponentInputBinding())],
    });
    const harness = await RouterTestingHarness.create(url);
    await harness.fixture.whenStable();
    return harness.routeNativeElement as HTMLElement;
  }

  it('shows the headline and the runner', async () => {
    const page = await open('/en');
    expect(page.querySelector('h1')?.textContent).toBe(
      'Watch web tracking happen to your own browser',
    );
    expect(
      page.querySelector('app-experiment-runner button')?.textContent?.trim(),
    ).toBe('Show me what this site can see');
    expect(page.querySelector('.disclosure')?.textContent).toContain(
      'Your browser asks our server one question',
    );
  });

  it('links to the lab', async () => {
    const page = await open('/en');
    const link = page.querySelector('a.onward');
    expect(link?.textContent?.trim()).toBe('Continue with the guided lab');
    expect(link?.getAttribute('href')).toBe('/en/lab');
  });

  it('renders in German', async () => {
    const page = await open('/de');
    expect(
      page.querySelector('app-experiment-runner button')?.textContent?.trim(),
    ).toBe('Zeig mir, was diese Seite sehen kann');
  });
});
