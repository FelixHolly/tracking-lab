import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { DEFAULT_LOCALE, Locale, isLocale } from './locale';
import { UI_TEXT_DE } from './ui-text.de';
import { UI_TEXT_EN } from './ui-text.en';
import { UiText } from './ui-text.model';

const UI_TEXT = { en: UI_TEXT_EN, de: UI_TEXT_DE } satisfies Record<
  Locale,
  UiText
>;

const LEADING_SEGMENT = /^\/([^/?#]*)/;

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  readonly locale = computed<Locale>(() => {
    const segment = LEADING_SEGMENT.exec(this.url())?.[1] ?? '';
    return isLocale(segment) ? segment : DEFAULT_LOCALE;
  });

  readonly text = computed<UiText>(() => UI_TEXT[this.locale()]);

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.locale();
    });
  }

  pathIn(target: Locale): string {
    const url = this.url();
    const segment = LEADING_SEGMENT.exec(url)?.[1] ?? '';
    const rest = isLocale(segment)
      ? url.slice(segment.length + 1)
      : url.replace(/^\/(?=$|[?#])/, '');
    return `/${target}${rest}`;
  }
}
