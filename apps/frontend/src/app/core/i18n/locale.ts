export const LOCALES = ['en', 'de'] as const;

export type Locale = (typeof LOCALES)[number];

// English dates and times follow British usage: day first, 24-hour clock.
export const FORMAT_LOCALE = {
  en: 'en-GB',
  de: 'de-DE',
} as const satisfies Record<Locale, string>;

export const DEFAULT_LOCALE: Locale = 'en';

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
