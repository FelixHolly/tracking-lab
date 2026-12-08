import { TestBed } from '@angular/core/testing';
import { ExperimentResult } from '../../experiment.model';
import { LinkDecorationReadout as Readout } from '../link-decoration.collector';
import { LINK_DECORATION_CONTENT_DE } from '../link-decoration.content.de';
import { LINK_DECORATION_CONTENT_EN } from '../link-decoration.content.en';
import { LinkDecorationReadout } from './link-decoration-readout';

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
  content = LINK_DECORATION_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(LinkDecorationReadout);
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

describe('LinkDecorationReadout', () => {
  const counts = { newsReports: 1, shopReports: 1 };

  it.each([
    [
      'both-arrived',
      'linked-both',
      'Followed. Both numbers in the link reached the shop.',
      'arrived',
      'arrived',
    ],
    [
      'only-unknown-arrived',
      'linked-unknown-only',
      'Followed. Your browser removed the well-known number, but the unknown one got through.',
      'did not arrive',
      'arrived',
    ],
    [
      'only-known-arrived',
      'linked-known-only',
      'Followed. One of the two numbers in the link reached the shop.',
      'arrived',
      'did not arrive',
    ],
    [
      'stripped',
      'stripped',
      'Neither number in the link reached the shop.',
      'did not arrive',
      'did not arrive',
    ],
  ] as const)('shows %s', (verdict, reason, headline, known, unknown) => {
    const host = render(
      result(reason === 'stripped' ? 'protected' : 'exposed', reason, {
        verdict,
        ...counts,
      }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(headline);
    expect(rows(host)).toEqual([
      ['fbclid', known],
      ['visit_ref', unknown],
    ]);
  });

  it.each([
    [
      'tracker-blocked',
      'protected',
      'The tracker never loaded on either site.',
    ],
    ['unclear', 'inconclusive', 'The trip did not give a clear result.'],
  ] as const)('shows no parameters for %s', (verdict, kind, headline) => {
    const host = render(result(kind, verdict, { verdict, ...counts }));
    expect(host.querySelector('.headline')?.textContent).toBe(headline);
    expect(host.querySelector('.folder')).toBeNull();
  });

  it('renders in German', () => {
    const host = render(
      result('exposed', 'linked-both', { verdict: 'both-arrived', ...counts }),
      LINK_DECORATION_CONTENT_DE,
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Verfolgt. Beide Nummern im Link sind im Shop angekommen.',
    );
    expect(rows(host)[0]).toEqual(['fbclid', 'angekommen']);
  });
});
