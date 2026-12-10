import { CollectorContext } from '../experiment.model';

export function collectorContext(
  overrides: Partial<CollectorContext> = {},
): CollectorContext {
  return {
    fetch: globalThis.fetch.bind(globalThis),
    state: {},
    signal: new AbortController().signal,
    locale: 'en',
    returnedRun: null,
    action: null,
    keep: () => undefined,
    ...overrides,
  };
}
