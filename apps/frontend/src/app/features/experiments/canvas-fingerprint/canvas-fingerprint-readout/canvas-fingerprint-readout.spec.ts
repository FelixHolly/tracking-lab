import { TestBed } from '@angular/core/testing';
import { ExperimentContent, ExperimentResult } from '../../experiment.model';
import { CanvasFingerprintReadout as Readout } from '../canvas-fingerprint.collector';
import { CANVAS_FINGERPRINT_CONTENT_DE } from '../canvas-fingerprint.content.de';
import { CANVAS_FINGERPRINT_CONTENT_EN } from '../canvas-fingerprint.content.en';
import { CanvasFingerprintReadout } from './canvas-fingerprint-readout';

const IMAGE = 'data:image/png;base64,iVBORw0KGgo=';
const FINGERPRINT = '3fa94c1e'.padEnd(64, '0');
const SECOND = '81c2d7aa'.padEnd(64, '1');

const DRAWN: Readout = {
  image: IMAGE,
  fingerprint: FINGERPRINT,
  secondFingerprint: null,
  seenElsewhere: null,
  seenFromThisTab: 0,
};

const result = (
  reason: string,
  readout: Readout | null,
): ExperimentResult<Readout> => ({
  outcome: { kind: 'inconclusive', reason },
  readout,
  facts: [],
  state: {},
});

function render(
  shown: ExperimentResult<Readout>,
  content: ExperimentContent = CANVAS_FINGERPRINT_CONTENT_EN,
): HTMLElement {
  const fixture = TestBed.createComponent(CanvasFingerprintReadout);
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

describe('CanvasFingerprintReadout', () => {
  it('shows the picture with a text alternative and the short code', () => {
    const host = render(result('drawn', DRAWN));
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Your browser drew this picture and let this page read it.',
    );
    const image = host.querySelector('img');
    expect(image?.getAttribute('src')).toBe(IMAGE);
    expect(image?.getAttribute('alt')).toBe(
      'The test picture as your browser drew it: two lines of text, an emoji, an orange rectangle and three overlapping circles.',
    );
    expect([
      image?.getAttribute('width'),
      image?.getAttribute('height'),
    ]).toEqual(['280', '80']);
    expect(rows(host)).toEqual([['Short form of the code', '3fa94c1e...']]);
  });

  it('shows the two counts once the server was asked', () => {
    const host = render(
      result('recognised', { ...DRAWN, seenElsewhere: 2, seenFromThisTab: 3 }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Recognised. Our server has seen exactly this picture before, outside this tab.',
    );
    expect(rows(host)).toEqual([
      ['Short form of the code', '3fa94c1e...'],
      ['Seen from elsewhere in the last hour', '2'],
      ['Sent from this tab', '3'],
    ]);
  });

  it('shows a count of zero', () => {
    const host = render(
      result('only-this-tab', {
        ...DRAWN,
        seenElsewhere: 0,
        seenFromThisTab: 1,
      }),
    );
    expect(rows(host)[1]).toEqual([
      'Seen from elsewhere in the last hour',
      '0',
    ]);
  });

  it('shows the second read when it differed', () => {
    const host = render(
      result('changes-every-read', { ...DRAWN, secondFingerprint: SECOND }),
    );
    expect(rows(host)).toEqual([
      ['Short form of the code', '3fa94c1e...'],
      ['Second read', '81c2d7aa...'],
    ]);
  });

  it('shows neither picture nor card when the read was blocked', () => {
    const host = render(
      result('read-blocked', {
        image: null,
        fingerprint: null,
        secondFingerprint: null,
        seenElsewhere: null,
        seenFromThisTab: 0,
      }),
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Your browser did not let this page read the picture.',
    );
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('.folder')).toBeNull();
  });

  it('has a text for every outcome in both languages', () => {
    for (const content of [
      CANVAS_FINGERPRINT_CONTENT_EN,
      CANVAS_FINGERPRINT_CONTENT_DE,
    ]) {
      for (const reason of [
        'drawn',
        'changes-every-read',
        'read-blocked',
        'recognised',
        'only-this-tab',
      ]) {
        const host = render(result(reason, DRAWN), content);
        const headline = host.querySelector('.headline')?.textContent ?? '';
        expect(headline.length).toBeGreaterThan(10);
        TestBed.resetTestingModule();
      }
    }
  });

  it('renders in German', () => {
    const host = render(
      result('recognised', { ...DRAWN, seenElsewhere: 1, seenFromThisTab: 1 }),
      CANVAS_FINGERPRINT_CONTENT_DE,
    );
    expect(host.querySelector('.headline')?.textContent).toBe(
      'Wiedererkannt. Unser Server hat genau dieses Bild schon gesehen, außerhalb dieses Tabs.',
    );
    expect(host.querySelector('img')?.getAttribute('alt')).toContain(
      'Das Testbild, wie dein Browser es gezeichnet hat',
    );
    expect(rows(host)[1]).toEqual([
      'In der letzten Stunde von woanders gesehen',
      '1',
    ]);
  });
});
