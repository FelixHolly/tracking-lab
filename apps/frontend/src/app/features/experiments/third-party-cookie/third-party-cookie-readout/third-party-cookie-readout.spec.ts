import { TestBed } from '@angular/core/testing';
import { ExperimentResult } from '../../experiment.model';
import { ThirdPartyCookieReadout as Readout } from '../third-party-cookie.collector';
import { THIRD_PARTY_COOKIE_CONTENT_DE } from '../third-party-cookie.content.de';
import { THIRD_PARTY_COOKIE_CONTENT_EN } from '../third-party-cookie.content.en';
import { ThirdPartyCookieReadout } from './third-party-cookie-readout';

const result = (
  kind: 'exposed' | 'protected' | 'inconclusive',
  reason: string,
  readout: Readout,
): ExperimentResult<Readout> => ({
  outcome: { kind, reason },
  readout,
  facts: [],
  state: {},
});

function render(
  shown: ExperimentResult<Readout>,
  content = THIRD_PARTY_COOKIE_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(ThirdPartyCookieReadout);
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

describe('ThirdPartyCookieReadout', () => {
  const linked = result('exposed', 'linked', {
    verdict: 'linked',
    newsRequests: 2,
    shopRequests: 2,
  });

  it('shows the verdict and what the tracker received', () => {
    const host = render(linked);
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Followed. The tracker saw the same cookie on the news site and on the shop.',
    );
    expect(rows(host)).toEqual([
      ['Requests from the news site', '2'],
      ['Requests from the shop', '2'],
    ]);
  });

  it.each([
    [
      'kept-apart',
      'Your browser gave the tracker a different cookie on each site.',
    ],
    [
      'not-accepted',
      "Your browser did not return the tracker's cookie on either site.",
    ],
    ['tracker-blocked', 'The tracker never loaded on either site.'],
  ] as const)('explains %s', (verdict, headline) => {
    const host = render(
      result('protected', verdict, {
        verdict,
        newsRequests: 2,
        shopRequests: 2,
      }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(headline);
    expect(rows(host)).toHaveLength(2);
  });

  it('shows no counts for an unclear trip', () => {
    const host = render(
      result('inconclusive', 'unclear', {
        verdict: 'unclear',
        newsRequests: 1,
        shopRequests: 0,
      }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'The trip did not give a clear result.',
    );
    expect(host.querySelector('.folder')).toBeNull();
  });

  it('renders in German', () => {
    const host = render(linked, THIRD_PARTY_COOKIE_CONTENT_DE);
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Verfolgt. Der Tracker hat auf der Nachrichtenseite und im Shop dasselbe Cookie gesehen.',
    );
    expect(rows(host)[0][0]).toBe('Anfragen von der Nachrichtenseite');
  });
});
