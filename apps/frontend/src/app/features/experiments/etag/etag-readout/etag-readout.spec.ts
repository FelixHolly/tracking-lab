import { TestBed } from '@angular/core/testing';
import { ExperimentResult } from '../../experiment.model';
import { ETAG_CONTENT_DE } from '../etag.content.de';
import { ETAG_CONTENT_EN } from '../etag.content.en';
import { EtagReadout as EtagReadoutData } from '../etag.collector';
import { EtagReadout } from './etag-readout';

const TOKEN = 'AAAAAAAAAAAAAAAAAAAAAA';

const recognised = (
  revalidated: boolean,
): ExperimentResult<EtagReadoutData> => ({
  outcome: { kind: 'exposed', reason: 'recognised' },
  readout: { token: TOKEN, visits: 3, revalidated },
  facts: [],
  state: { token: TOKEN },
});

function render(
  result: ExperimentResult<EtagReadoutData>,
  content = ETAG_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(EtagReadout);
  fixture.componentRef.setInput('result', result);
  fixture.componentRef.setInput('content', content);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('EtagReadout', () => {
  it('shows the count in the headline', () => {
    const host = render(recognised(true));
    expect(host.textContent).toContain(
      'Recognised. The server has seen this number 3 times.',
    );
    expect(host.textContent).toContain('No cookie was used.');
  });

  it('shows the header line only when the browser revalidated', () => {
    expect(render(recognised(true)).textContent).toContain(
      `If-None-Match: "${TOKEN}"`,
    );
    expect(render(recognised(false)).textContent).not.toContain(
      'If-None-Match',
    );
  });

  it('explains a protected outcome', () => {
    const host = render({
      outcome: { kind: 'protected', reason: 'cache-not-reused' },
      readout: { token: TOKEN, visits: 1, revalidated: false },
      facts: [],
      state: {},
    });
    expect(host.textContent).toContain(
      'Your browser did not reuse its stored copy.',
    );
  });

  it('renders in German', () => {
    const host = render(recognised(true), ETAG_CONTENT_DE);
    expect(host.textContent).toContain('3-mal');
  });
});
