import { DOCUMENT } from '@angular/common';
import { InjectionToken, inject } from '@angular/core';

/** Sends the tab to another site. A trip continues there and comes back on its own. */
export const LEAVE_PAGE = new InjectionToken<(url: string) => void>(
  'leave page',
  {
    providedIn: 'root',
    factory: () => {
      const document = inject(DOCUMENT);
      return (url) => document.location.assign(url);
    },
  },
);
