import { TestBed } from '@angular/core/testing';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { CookieRespawningReadout as Readout } from '../cookie-respawning.collector';
import { COOKIE_RESPAWNING_CONTENT_DE } from '../cookie-respawning.content.de';
import { COOKIE_RESPAWNING_CONTENT_EN } from '../cookie-respawning.content.en';
import { CookieRespawningReadout } from './cookie-respawning-readout';

const LINE = 'respawn_id=AAAAAAAAAAAAAAAAAAAAAA';

const result = (
  reason: string,
  readout: Readout | null,
): ExperimentResult<Readout> => ({
  outcome: { kind: 'inconclusive', reason },
  readout,
  facts: [],
  state: {},
});

const STORED: Readout = {
  jar: [{ moment: 'now', cookie: LINE }],
  copies: ['storage', 'database'],
  restoredFrom: null,
};

const RESPAWNED: Readout = {
  jar: [
    { moment: 'before-deletion', cookie: LINE },
    { moment: 'after-deletion', cookie: null },
    { moment: 'after-respawning', cookie: LINE },
  ],
  copies: ['storage', 'database'],
  restoredFrom: 'database',
};

function render(
  shown: ExperimentResult<Readout>,
  content: ExperimentContent = COOKIE_RESPAWNING_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(CookieRespawningReadout);
  fixture.componentRef.setInput('result', shown);
  fixture.componentRef.setInput('content', content);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const rows = (host: HTMLElement) =>
  [...host.querySelectorAll('.fact')].map((row) => [
    row.querySelector('dt')?.textContent?.trim(),
    row.querySelector('dd')?.textContent?.trim(),
  ]);

describe('CookieRespawningReadout', () => {
  it('counts the places the number is kept in', () => {
    const host = render(result('stored', STORED));
    expect(host.querySelector('.headline')?.textContent).toBe(
      'A number is now kept in 3 places in your browser.',
    );
    expect(rows(host)).toEqual([
      ['Now', LINE],
      ['Copies kept in', 'storage, database'],
    ]);
  });

  it('counts fewer places when a store refused', () => {
    const host = render(result('stored', { ...STORED, copies: ['database'] }));
    expect(host.querySelector('.headline')?.textContent).toBe(
      'A number is now kept in 2 places in your browser.',
    );
  });

  it('shows the jar before deletion, after deletion and after the visit', () => {
    const host = render(result('respawned', RESPAWNED));
    expect(host.querySelector('.headline')?.textContent).toBe(
      'The cookie is back, with the same number.',
    );
    expect(host.textContent).toContain(
      'read the number from a database in your browser and wrote',
    );
    expect(rows(host)).toEqual([
      ['Before deletion', LINE],
      ['After deletion', 'empty'],
      ['After the visit', LINE],
      ['Copies kept in', 'storage, database'],
    ]);
  });

  it('says in words that no copy is kept', () => {
    const host = render(
      result('no-copies-kept', { ...STORED, copies: [], restoredFrom: null }),
    );
    expect(rows(host).at(-1)).toEqual(['Copies kept in', 'nowhere']);
  });

  it('has a text for every outcome in both languages', () => {
    for (const content of [
      COOKIE_RESPAWNING_CONTENT_EN,
      COOKIE_RESPAWNING_CONTENT_DE,
    ]) {
      for (const reason of [
        'stored',
        'still-there',
        'cookie-deleted',
        'nothing-left',
        'respawned',
        'every-copy-gone',
        'no-copies-kept',
        'nothing-kept',
        'cookie-refused',
      ]) {
        const host = render(result(reason, RESPAWNED), content);
        const headline = host.querySelector('.headline')?.textContent ?? '';
        expect(headline.length).toBeGreaterThan(10);
        expect(host.textContent).not.toMatch(/\{\w+\}/);
        TestBed.resetTestingModule();
      }
    }
  });

  it('renders in German', () => {
    const host = render(
      result('respawned', { ...RESPAWNED, restoredFrom: 'storage' }),
      COOKIE_RESPAWNING_CONTENT_DE,
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Das Cookie ist wieder da, mit derselben Zahl.',
    );
    expect(host.textContent).toContain(
      'las die Zahl aus dem Speicher deines Browsers',
    );
    expect(rows(host)[1]).toEqual(['Nach dem Löschen', 'leer']);
  });

  it('shows no jar without a readout', () => {
    const host = render(result('stored', null));
    expect(host.querySelector('.folder')).toBeNull();
  });
});
