import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ETAG_ENTRY, seedDossier } from '../dossier-testing';
import { TECHNIQUE_CLEANUPS } from '../forget';
import { ForgetButton } from './forget-button';

describe('ForgetButton', () => {
  let fixture: ComponentFixture<ForgetButton>;

  beforeEach(() => sessionStorage.clear());

  async function render(cleanup: () => Promise<void>): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: TECHNIQUE_CLEANUPS,
          useValue: { etag: async () => cleanup },
        },
      ],
    });
    fixture = TestBed.createComponent(ForgetButton);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  async function press(host: HTMLElement): Promise<void> {
    host.querySelector('button')?.click();
    await new Promise((done) => setTimeout(done));
    await fixture.whenStable();
  }

  it('is hidden while the dossier is empty', async () => {
    const host = await render(async () => undefined);
    expect(host.querySelector('button')).toBeNull();
    expect(host.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('shows that everything is forgotten after a success', async () => {
    seedDossier(ETAG_ENTRY);
    const host = await render(async () => undefined);
    expect(host.querySelector('button')?.textContent?.trim()).toBe(
      'Forget everything now',
    );
    await press(host);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'Everything is forgotten.',
    );
    expect(host.querySelector('button')).toBeNull();
  });

  it('says so when the server could not be reached', async () => {
    seedDossier(ETAG_ENTRY);
    const host = await render(async () => {
      throw new Error('offline');
    });
    await press(host);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'Removed from this browser. Our server could not be reached',
    );
    expect(sessionStorage.getItem('dossier')).toBeNull();
  });
});
