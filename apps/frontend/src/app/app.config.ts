import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideClientHydration,
  withNoIncrementalHydration,
} from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { appRoutes } from './app.routes';
import { provideExperimentCleanups } from './features/experiments/experiment-cleanups';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideBrowserGlobalErrorListeners(),
    // Incremental hydration brings event replay, whose inline script the Content Security Policy forbids.
    provideClientHydration(withNoIncrementalHydration()),
    provideRouter(appRoutes, withComponentInputBinding()),
    provideExperimentCleanups(),
  ],
};
