import { DOCUMENT } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LocaleService } from './locale.service';
import { UI_TEXT_DE } from './ui-text.de';
import { UI_TEXT_EN } from './ui-text.en';

@Component({ template: '' })
class Blank {}

async function at(url: string): Promise<LocaleService> {
  TestBed.configureTestingModule({
    providers: [provideRouter([{ path: '**', component: Blank }])],
  });
  const harness = await RouterTestingHarness.create(url);
  harness.detectChanges();
  return TestBed.inject(LocaleService);
}

describe('LocaleService', () => {
  it('reads the locale from the first path segment', async () => {
    expect((await at('/de/lab')).locale()).toBe('de');
  });

  it('reads English', async () => {
    expect((await at('/en')).locale()).toBe('en');
  });

  it('falls back to English for the root and for unknown segments', async () => {
    expect((await at('/')).locale()).toBe('en');
    TestBed.resetTestingModule();
    expect((await at('/xx/lab')).locale()).toBe('en');
  });

  it('returns the interface text of the locale', async () => {
    const service = await at('/de/lab');
    expect(service.text().run).toBe('In meinem Browser ausführen');
    expect(service.text()).toBe(UI_TEXT_DE);
  });

  it('builds the same address in another locale, keeping query and fragment', async () => {
    const service = await at('/en/lab/etag?x=1#how');
    expect(service.pathIn('de')).toBe('/de/lab/etag?x=1#how');
    expect(service.pathIn('en')).toBe('/en/lab/etag?x=1#how');
  });

  it('builds a locale address from the root', async () => {
    expect((await at('/')).pathIn('de')).toBe('/de');
  });

  it('sets the language on the document element', async () => {
    await at('/de/lab');
    TestBed.tick();
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('de');
  });
});

describe('interface text', () => {
  const strings = (value: unknown): string[] =>
    typeof value === 'string'
      ? [value]
      : Object.values(value as Record<string, unknown>).flatMap(strings);

  it.each([
    ['English', UI_TEXT_EN],
    ['German', UI_TEXT_DE],
  ])('%s has no empty string and no em dash', (_name, text) => {
    for (const value of strings(text)) {
      expect(value.trim()).not.toBe('');
      expect(value).not.toMatch(/[–—]/);
    }
  });

  it('has the same keys in both languages', () => {
    const keys = (value: unknown, prefix = ''): string[] =>
      typeof value === 'string'
        ? [prefix]
        : Object.entries(value as Record<string, unknown>).flatMap(
            ([key, inner]) => keys(inner, `${prefix}.${key}`),
          );
    expect(keys(UI_TEXT_DE)).toEqual(keys(UI_TEXT_EN));
  });
});

describe('LocaleService before the first navigation', () => {
  afterEach(() => history.replaceState(null, '', '/'));

  it('takes the language from the address of the document', () => {
    history.replaceState(null, '', '/de/lab/etag');
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    expect(TestBed.inject(LocaleService).locale()).toBe('de');
  });
});
