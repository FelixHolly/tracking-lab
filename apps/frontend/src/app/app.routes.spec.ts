import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appRoutes } from './app.routes';

describe('app routes', () => {
  async function open(url: string): Promise<HTMLElement> {
    TestBed.configureTestingModule({ providers: [provideRouter(appRoutes)] });
    const harness = await RouterTestingHarness.create(url);
    harness.detectChanges();
    return harness.routeNativeElement as HTMLElement;
  }

  it('shows the not-found page for an unknown language', async () => {
    const page = await open('/xx');
    expect(page.textContent).toContain('This page does not exist');
  });

  it('shows the not-found page for an unknown path in a language', async () => {
    const page = await open('/de/nope');
    expect(page.textContent).toContain('Diese Seite gibt es nicht');
  });
});
