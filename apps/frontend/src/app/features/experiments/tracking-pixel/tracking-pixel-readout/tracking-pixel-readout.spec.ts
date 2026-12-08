import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ExperimentResult } from '../../experiment.model';
import { TrackingPixelReadout as Readout } from '../tracking-pixel.collector';
import { TRACKING_PIXEL_CONTENT_DE } from '../tracking-pixel.content.de';
import { TRACKING_PIXEL_CONTENT_EN } from '../tracking-pixel.content.en';
import { TrackingPixelReadout } from './tracking-pixel-readout';

@Component({ template: '' })
class Blank {}

const seen = (
  reason: string,
  overrides: Partial<Readout> = {},
): ExperimentResult<Readout> => ({
  outcome: { kind: 'exposed', reason },
  readout: {
    requests: 2,
    seenOn: 'lab',
    firstSeenAt: '2026-12-08T10:00:00Z',
    sameAddress: true,
    sameBrowser: true,
    cookieReturned: reason === 'seen-with-cookie',
    ...overrides,
  },
  facts: [],
  state: {},
});

async function render(
  result: ExperimentResult<Readout>,
  url = '/en',
): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', component: Blank }])],
  });
  await TestBed.inject(Router).navigateByUrl(url);
  const fixture = TestBed.createComponent(TrackingPixelReadout);
  fixture.componentRef.setInput('result', result);
  fixture.componentRef.setInput(
    'content',
    url.startsWith('/de')
      ? TRACKING_PIXEL_CONTENT_DE
      : TRACKING_PIXEL_CONTENT_EN,
  );
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

const values = (host: HTMLElement) =>
  [...host.querySelectorAll('.fact dd')].map((cell) =>
    cell.textContent?.trim(),
  );

describe('TrackingPixelReadout', () => {
  it("shows the tracker's note", async () => {
    const host = await render(seen('seen-with-cookie'));
    expect(host.querySelector('.headline')?.textContent).toBe(
      'The tracker saw you here, and its cookie came back.',
    );
    const [site, time, ...rest] = values(host);
    expect(site).toBe('this lab');
    expect(time).toMatch(/\d{2}:\d{2}:\d{2}/);
    expect(rest).toEqual(['2', 'yes', 'yes', 'yes']);
    expect(host.querySelector('time')?.getAttribute('datetime')).toBe(
      '2026-12-08T10:00:00Z',
    );
  });

  it('says when the cookie did not come back or the address differs', async () => {
    const host = await render(
      seen('seen-without-cookie', { sameAddress: false }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'The tracker saw you here, but your browser did not return its cookie.',
    );
    expect(values(host).slice(2)).toEqual(['2', 'no', 'yes', 'no']);
  });

  it.each([
    ['blocked', 'protected', 'The image never reached the tracker.'],
    [
      'not-attributed',
      'inconclusive',
      'The image loaded, but the tracker could not tell where the request came from.',
    ],
  ] as const)('shows no note for %s', async (reason, kind, headline) => {
    const host = await render({
      outcome: { kind, reason },
      readout: {
        requests: 0,
        seenOn: null,
        firstSeenAt: null,
        sameAddress: false,
        sameBrowser: false,
        cookieReturned: false,
      },
      facts: [],
      state: {},
    });
    expect(host.querySelector('.headline')?.textContent).toBe(headline);
    expect(host.querySelector('.folder')).toBeNull();
  });

  it('renders in German', async () => {
    const host = await render(seen('seen-with-cookie'), '/de');
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Der Tracker hat dich hier gesehen, und sein Cookie kam zurück.',
    );
    expect(values(host)[0]).toBe('dieses Labor');
    expect(values(host).slice(3)).toEqual(['ja', 'ja', 'ja']);
  });
});
