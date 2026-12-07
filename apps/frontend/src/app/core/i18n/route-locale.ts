import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { SITE_NAME } from '../config/site';
import { DEFAULT_LOCALE, Locale, isLocale } from './locale';
import { UI_TEXT } from './ui-text';
import { UiText } from './ui-text.model';

export function routeLocale(route: ActivatedRouteSnapshot): Locale {
  const lang = route.paramMap.get('lang') ?? '';
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

export function pageTitle(
  pick: (text: UiText, route: ActivatedRouteSnapshot) => string | undefined,
): ResolveFn<string> {
  return (route) => {
    const page = pick(UI_TEXT[routeLocale(route)], route);
    return page ? `${page} - ${SITE_NAME}` : SITE_NAME;
  };
}
