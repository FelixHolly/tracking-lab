import { ResolveFn, Route } from '@angular/router';
import { pageTitle, routeLocale } from '../../core/i18n/route-locale';
import { Locale } from '../../core/i18n/locale';
import { AboutContent } from './about.content';

const CONTENT: Readonly<Record<Locale, () => Promise<AboutContent>>> = {
  en: () => import('./about.content.en').then((m) => m.ABOUT_CONTENT_EN),
  de: () => import('./about.content.de').then((m) => m.ABOUT_CONTENT_DE),
};

const aboutContent: ResolveFn<AboutContent> = (route) =>
  CONTENT[routeLocale(route)]();

export const aboutRoutes: Route[] = [
  {
    path: '',
    loadComponent: () =>
      import('./about-page/about-page').then((m) => m.AboutPage),
    resolve: { content: aboutContent },
    title: pageTitle((text) => text.pages.about),
  },
];
