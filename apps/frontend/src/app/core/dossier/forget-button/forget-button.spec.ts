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

  it('moves focus to the message, because the button is gone', async () => {
    seedDossier(ETAG_ENTRY);
    const host = await render(async () => undefined);
    document.body.append(host);
    try {
      host.querySelector('button')?.focus();
      await press(host);
      expect(document.activeElement).toBe(
        host.querySelector('[aria-live="polite"]'),
      );
    } finally {
      host.remove();
    }
  });

  it('leaves focus alone when the visitor has moved on meanwhile', async () => {
    seedDossier(ETAG_ENTRY);
    const host = await render(async () => undefined);
    const elsewhere = document.createElement('button');
    document.body.append(host, elsewhere);
    try {
      host.querySelector('button')?.click();
      elsewhere.focus();
      await new Promise((done) => setTimeout(done));
      await fixture.whenStable();
      expect(document.activeElement).toBe(elsewhere);
    } finally {
      host.remove();
      elsewhere.remove();
    }
  });

  it('says so when a deletion could not be confirmed', async () => {
    seedDossier(ETAG_ENTRY);
    const host = await render(async () => {
      throw new Error('offline');
    });
    await press(host);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toContain(
      'Your dossier is gone, but not every deletion could be confirmed.',
    );
    expect(sessionStorage.getItem('dossier')).toBeNull();
  });

  it('is shown for a trip that is under way', async () => {
    sessionStorage.setItem(
      'held-runs',
      '{"third-party-cookie":{"run":"k3f9Qw2LxT0aBc8dEfGhIj"}}',
    );
    const host = await render(async () => undefined);
    expect(host.querySelector('button')).not.toBeNull();
    await press(host);
    expect(host.querySelector('button')).toBeNull();
    expect(sessionStorage.length).toBe(0);
  });

  it('is shown when an earlier tab left only a cookie', async () => {
    document.cookie = 'respawn_id=x; Path=/';
    try {
      const host = await render(async () => undefined);
      expect(host.querySelector('button')).not.toBeNull();
    } finally {
      document.cookie = 'respawn_id=; Path=/; Max-Age=0';
    }
  });

  it('is shown when an earlier tab left something in the browser', async () => {
    localStorage.setItem('first-party-storage', '{"id":"x"}');
    try {
      const host = await render(async () => undefined);
      expect(host.querySelector('button')).not.toBeNull();
      await press(host);
      expect(localStorage.length).toBe(0);
      expect(host.querySelector('button')).toBeNull();
    } finally {
      localStorage.clear();
    }
  });
});
