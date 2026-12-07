import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ExperimentResult } from '../../experiment.model';
import { RequestDataReadout as RequestDataReadoutData } from '../request-data.collector';
import { REQUEST_DATA_CONTENT_DE } from '../request-data.content.de';
import { REQUEST_DATA_CONTENT_EN } from '../request-data.content.en';
import { RequestDataReadout } from './request-data-readout';

@Component({ template: '' })
class Blank {}

const READOUT: RequestDataReadoutData = {
  ipAddress: '203.0.113.7',
  ipVersion: 'IPv4',
  city: 'Hamburg',
  countryCode: 'DE',
  network: 'Example Net',
  browser: 'Firefox',
  system: 'macOS',
  userAgent: 'Mozilla/5.0 (Macintosh) Firefox/133.0',
  languages: ['de-DE', 'de', 'en'],
  globalPrivacyControl: false,
};

const resultWith = (
  readout: RequestDataReadoutData,
): ExperimentResult<RequestDataReadoutData> => ({
  outcome: { kind: 'exposed', reason: 'request-read' },
  readout,
  facts: [],
  state: {},
});

describe('RequestDataReadout', () => {
  async function render(
    readout: RequestDataReadoutData,
    url = '/en',
  ): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: Blank }])],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(RequestDataReadout);
    fixture.componentRef.setInput('result', resultWith(readout));
    fixture.componentRef.setInput(
      'content',
      url.startsWith('/de') ? REQUEST_DATA_CONTENT_DE : REQUEST_DATA_CONTENT_EN,
    );
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  const rows = (host: HTMLElement) =>
    Object.fromEntries(
      [...host.querySelectorAll('.fact')].map((row) => [
        row.querySelector('dt')?.textContent?.trim(),
        row.querySelector('dd')?.textContent?.trim(),
      ]),
    );

  it('shows what the request told', async () => {
    const host = await render(READOUT);
    expect(host.querySelector('.headline')?.textContent).toBe(
      'This is what one request told us.',
    );
    expect(rows(host)).toEqual({
      'IP address': '203.0.113.7',
      'Approximate location': 'Hamburg, Germany',
      'Network operator': 'Example Net',
      Browser: 'Firefox',
      System: 'macOS',
      Languages: 'de-DE, de, en',
    });
    expect(host.querySelector('pre')?.textContent).toBe(READOUT.userAgent);
  });

  it('shows the country in the language of the page', async () => {
    const host = await render(READOUT, '/de');
    expect(rows(host)['Ungefährer Standort']).toBe('Hamburg, Deutschland');
  });

  it('omits the location when it is unknown', async () => {
    const host = await render({
      ...READOUT,
      city: undefined,
      countryCode: undefined,
      network: undefined,
    });
    expect(Object.keys(rows(host))).not.toContain('Approximate location');
    expect(Object.keys(rows(host))).not.toContain('Network operator');
  });

  it('credits the location data only when it is shown', async () => {
    const withPlace = await render(READOUT);
    const credit = withPlace.querySelector('.credit a');
    expect(withPlace.querySelector('.credit')?.textContent).toContain(
      'Location data: DB-IP',
    );
    expect(credit?.getAttribute('href')).toBe('https://db-ip.com');
    expect(credit?.getAttribute('rel')).toBe('noreferrer');
    TestBed.resetTestingModule();
    const without = await render({
      ...READOUT,
      city: undefined,
      countryCode: undefined,
      network: undefined,
    });
    expect(without.querySelector('.credit')).toBeNull();
  });

  it('shows where the visitor came from and the privacy signal', async () => {
    const host = await render({
      ...READOUT,
      cameFrom: 'news.example',
      globalPrivacyControl: true,
    });
    expect(rows(host)['Came from']).toBe('news.example');
    expect(host.textContent).toContain('Global Privacy Control');
  });

  it('omits rows for a browser it does not know', async () => {
    const host = await render({ ...READOUT, browser: null, system: null });
    expect(Object.keys(rows(host))).not.toContain('Browser');
    expect(Object.keys(rows(host))).not.toContain('System');
  });
});
