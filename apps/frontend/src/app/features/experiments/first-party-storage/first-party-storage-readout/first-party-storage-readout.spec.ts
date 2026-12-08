import { TestBed } from '@angular/core/testing';
import { ExperimentResult } from '../../experiment.model';
import { FirstPartyStorageReadout as Readout } from '../first-party-storage.collector';
import { FIRST_PARTY_STORAGE_CONTENT_DE } from '../first-party-storage.content.de';
import { FIRST_PARTY_STORAGE_CONTENT_EN } from '../first-party-storage.content.en';
import { FirstPartyStorageReadout } from './first-party-storage-readout';

const A = 'AAAAAAAAAAAAAAAAAAAAAA';
const B = 'BBBBBBBBBBBBBBBBBBBBBB';
const LINE = `visitor=${A}; Path=/api/experiments/first-party-storage; Max-Age=3600; Secure; HttpOnly; SameSite=Strict`;

const recognised = (
  overrides: Partial<Readout> = {},
): ExperimentResult<Readout> => ({
  outcome: { kind: 'exposed', reason: 'recognised' },
  readout: {
    cookieId: A,
    setCookie: LINE,
    visits: 3,
    storageId: B,
    storageVisits: 2,
    ...overrides,
  },
  facts: [],
  state: {},
});

function render(
  result: ExperimentResult<Readout>,
  content = FIRST_PARTY_STORAGE_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(FirstPartyStorageReadout);
  fixture.componentRef.setInput('result', result);
  fixture.componentRef.setInput('content', content);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

const values = (host: HTMLElement) =>
  [...host.querySelectorAll('.fact dd')].map((cell) =>
    cell.textContent?.trim(),
  );

describe('FirstPartyStorageReadout', () => {
  it('shows the visit count in the headline', () => {
    const host = render(recognised());
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Recognised. This is visit 3.',
    );
  });

  it('shows both numbers, both counts and the cookie line', () => {
    const host = render(recognised());
    expect(values(host)).toEqual([A, '3', B, '2']);
    expect(host.querySelector('pre')?.textContent).toBe(LINE);
    expect(host.querySelectorAll('.attributes li')).toHaveLength(5);
  });

  it('leaves out the cookie when the browser did not return it', () => {
    const host = render(recognised({ cookieId: null, visits: 1 }));
    expect(values(host)).toEqual([B, '2']);
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Recognised. This is visit 2.',
    );
    expect(host.querySelector('pre')).toBeNull();
  });

  it('leaves out the storage number when the browser refused it', () => {
    const host = render(recognised({ storageId: null, storageVisits: 0 }));
    expect(values(host)).toEqual([A, '3']);
  });

  it('explains when nothing was kept', () => {
    const host = render({
      outcome: { kind: 'protected', reason: 'nothing-kept' },
      readout: {
        cookieId: null,
        setCookie: LINE,
        visits: 1,
        storageId: null,
        storageVisits: 0,
      },
      facts: [],
      state: {},
    });
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Your browser kept neither the cookie nor the stored number.',
    );
    expect(host.querySelector('.folder')).toBeNull();
  });

  it('renders in German', () => {
    const host = render(recognised(), FIRST_PARTY_STORAGE_CONTENT_DE);
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Wiedererkannt. Das ist Besuch 3.',
    );
  });
});
